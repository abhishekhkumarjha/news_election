"""
Build the app's static election data from lok_sabha_dataset/lok_sabha_elections.db.

Outputs (public/data/):
  national.json     party seats and computed vote share for every Lok Sabha, 1951-52 to 2024
  seats-2024.json   all 543 constituencies of 2024 with full candidate results and seat history 2009-2024
  people.json       name-based electoral record of winners and runners-up, 2009-2024
  provenance.json   source registry, licence flags and verification-status counts

Run:  python scripts/build_data.py      (stdlib only)
The script validates its own output and exits non-zero if a check fails.
"""
from __future__ import annotations

import difflib
import json
import re
import sqlite3
import sys
from collections import Counter, defaultdict
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DB = ROOT / "lok_sabha_dataset" / "lok_sabha_elections.db"
OUT = ROOT / "public" / "data"

# ── Party normalisation ──────────────────────────────────────────────────────
# 2014+ sources use full names; 1951-2009 sources use abbreviations.
FULL_TO_CODE = {
    "Bharatiya Janata Party": "BJP",
    "Indian National Congress": "INC",
    "Samajwadi Party": "SP",
    "All India Trinamool Congress": "AITC",
    "Dravida Munnetra Kazhagam": "DMK",
    "Telugu Desam": "TDP",
    "Janata Dal (United)": "JD(U)",
    "Shiv Sena (Uddhav Balasaheb Thackrey)": "SS(UBT)",
    "Nationalist Congress Party Sharadchandra Pawar": "NCP(SP)",
    "Shiv Sena": "SHS",
    "Shivsena": "SHS",
    "Lok Janshakti Party(Ram Vilas)": "LJP(RV)",
    "Lok Jan Shakti Party": "LJP",
    "Rashtriya Janata Dal": "RJD",
    "Communist Party of India (Marxist)": "CPI(M)",
    "Indian Union Muslim League": "IUML",
    "Aam Aadmi Party": "AAP",
    "Jharkhand Mukti Morcha": "JMM",
    "Communist Party of India (Marxist-Leninist) (Liberation)": "CPI(ML)L",
    "Communist Party of India": "CPI",
    "Viduthalai Chiruthaigal Katchi": "VCK",
    "Jammu & Kashmir National Conference": "NC",
    "Yuvajana Sramika Rythu Congress Party": "YSRCP",
    "Janata Dal (Secular)": "JD(S)",
    "Rashtriya Lok Dal": "RLD",
    "Janasena Party": "JSP",
    "Nationalist Congress Party": "NCP",
    "AJSU Party": "AJSU",
    "Asom Gana Parishad": "AGP",
    "United Peoples Party Liberal": "UPPL",
    "Apna Dal (Soneylal)": "AD(S)",
    "Apna Dal": "AD",
    "Hindustani Awam Morcha (Secular)": "HAM",
    "Sikkim Krantikari Morcha": "SKM",
    "Kerala Congress": "KC",
    "Kerala Congress (M)": "KC(M)",
    "Revolutionary Socialist Party": "RSP",
    "Marumalarchi Dravida Munnetra Kazhagam": "MDMK",
    "Bharat Adivasi Party": "BAP",
    "Rashtriya Loktantrik Party": "RLP",
    "All India Majlis-E-Ittehadul Muslimeen": "AIMIM",
    "Shiromani Akali Dal": "SAD",
    "Voice of the People Party": "VPP",
    "Zoram Peoples Movement": "ZPM",
    "Aazad Samaj Party (Kanshi Ram)": "ASP(KR)",
    "Independent": "IND",
    "Bahujan Samaj Party": "BSP",
    "Biju Janata Dal": "BJD",
    "All India Anna Dravida Munnetra Kazhagam": "AIADMK",
    "Telangana Rashtra Samithi": "TRS",
    "Bharat Rashtra Samithi": "BRS",
    "All India United Democratic Front": "AIUDF",
    "Mizo National Front": "MNF",
    "Naga Peoples Front": "NPF",
    "National Peoples Party": "NPP",
    "Nationalist Democratic Progressive Party": "NDPP",
    "All India N.R. Congress": "AINRC",
    "Indian National Lok Dal": "INLD",
    "Jammu & Kashmir Peoples Democratic Party": "PDP",
    "Pattali Makkal Katchi": "PMK",
    "Rashtriya Lok Samta Party": "RLSP",
    "Sikkim Democratic Front": "SDF",
    "Swabhimani Paksha": "SWP",
    "Desiya Murpokku Dravida Kazhagam": "DMDK",
}
# Abbreviations used in the 1951-2009 batch that differ from modern codes.
CODE_ALIASES = {
    "INC(I)": "INC",  # Congress (Indira), 1980: the main Congress party; counted as INC
    "CPM": "CPI(M)",
    "ADMK": "AIADMK",
    "ADK": "AIADMK",
    "KEC(M)": "KC(M)",
    "MUL": "IUML",
    "JKN": "NC",
    "AUDF": "AIUDF",
}
PARTY_NAMES = {
    "BJP": "Bharatiya Janata Party", "INC": "Indian National Congress", "SP": "Samajwadi Party",
    "AITC": "All India Trinamool Congress", "DMK": "Dravida Munnetra Kazhagam", "TDP": "Telugu Desam Party",
    "JD(U)": "Janata Dal (United)", "SS(UBT)": "Shiv Sena (UBT)", "NCP(SP)": "NCP (Sharadchandra Pawar)",
    "SHS": "Shiv Sena", "CPI(M)": "Communist Party of India (Marxist)", "CPI": "Communist Party of India",
    "BSP": "Bahujan Samaj Party", "AIADMK": "All India Anna DMK", "BJD": "Biju Janata Dal",
    "YSRCP": "YSR Congress Party", "RJD": "Rashtriya Janata Dal", "IND": "Independent",
    "BJS": "Bharatiya Jana Sangh", "BLD": "Bharatiya Lok Dal (Janata Party)", "JD": "Janata Dal",
    "JNP": "Janata Party", "SWA": "Swatantra Party", "TRS": "Telangana Rashtra Samithi",
    "SOC": "Socialist Party", "JS": "Bharatiya Jana Sangh", "PSP": "Praja Socialist Party",
    "SSP": "Samyukta Socialist Party", "NCO": "Indian National Congress (Organisation)",
    "INC(U)": "Indian National Congress (Urs)", "JNP(S)": "Janata Party (Secular)", "TMC(M)": "Tamil Maanila Congress",
}


def clean(s: str) -> str:
    s = s.replace("�", " ").replace("–", " ").replace("—", " ").replace("’", "'").replace("'", "")
    return re.sub(r"\s+", " ", s).strip()


def party_code(name: str) -> str:
    n = clean(name)
    if n in FULL_TO_CODE:
        return FULL_TO_CODE[n]
    # strip spaces inside parentheses: "Janata Dal (United)" variants
    n2 = re.sub(r"\s*\(\s*", " (", n).replace(" )", ")")
    if n2 in FULL_TO_CODE:
        return FULL_TO_CODE[n2]
    if n in CODE_ALIASES:
        return CODE_ALIASES[n]
    if len(n) <= 12 and " " not in n:
        return n  # already an abbreviation
    return n  # unknown full name; kept as reported


# ── State normalisation (to the boundary file's names) ───────────────────────
STATE_MAP = {
    "A&N ISLANDS": "Andaman and Nicobar Islands",
    "ANDAMAN & NICOBAR ISLANDS": "Andaman and Nicobar Islands",
    "D&N HAVELI": "Dadra and Nagar Haveli and Daman and Diu",
    "DADRA & NAGAR HAVELI": "Dadra and Nagar Haveli and Daman and Diu",
    "DAMAN & DIU": "Dadra and Nagar Haveli and Daman and Diu",
    "DADRA & NAGAR HAVELI AND DAMAN & DIU": "Dadra and Nagar Haveli and Daman and Diu",
    "JAMMU & KASHMIR": "Jammu and Kashmir",
    "NCT OF DELHI": "Delhi",
    "DELHI": "Delhi",
    "ORISSA": "Odisha",
}


def state_name(raw: str) -> str:
    if raw in STATE_MAP:
        return STATE_MAP[raw]
    return " ".join(w if w in ("and",) else w.capitalize() for w in raw.lower().split())


# Constituency groups whose seats moved between states after 2008 (AP/TG split,
# J&K/Ladakh split). Seat history is matched within these groups.
STATE_GROUP = {"Telangana": "AP+TG", "Andhra Pradesh": "AP+TG", "Ladakh": "JK+LA", "Jammu and Kashmir": "JK+LA"}


def slug(s: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def norm_pc(name: str) -> str:
    n = re.sub(r"\((SC|ST)\)", "", name.upper())
    return re.sub(r"[^A-Z]", "", n)


def main() -> int:
    if not DB.exists():
        print(f"Database not found: {DB}", file=sys.stderr)
        return 1
    db = sqlite3.connect(DB)
    db.row_factory = sqlite3.Row
    OUT.mkdir(parents=True, exist_ok=True)
    errors: list[str] = []

    # ── National series ──────────────────────────────────────────────────────
    elections = db.execute("SELECT * FROM elections ORDER BY lok_sabha_number").fetchall()
    national = []
    for e in elections:
        rows = db.execute(
            """SELECT p.party_name, r.votes, r.is_winner FROM results r JOIN parties p USING(party_id)
               WHERE r.election_id = ?""",
            (e["election_id"],),
        ).fetchall()
        seats: Counter[str] = Counter()
        votes: Counter[str] = Counter()
        total_votes = 0
        for r in rows:
            code = party_code(r["party_name"])
            if code == "SP" and e["start_year"] < 1992:
                code = "SOC"  # Socialist Party (1950s-70s), not the Samajwadi Party (founded 1992)
            if r["is_winner"]:
                seats[code] += 1
            if r["votes"]:
                votes[code] += r["votes"]
                total_votes += r["votes"]
        total_seats = sum(seats.values())
        top = [p for p, _ in seats.most_common(12)]
        for must in ("BJP", "INC"):
            if must not in top and (seats[must] or votes[must]):
                top.append(must)
        national.append({
            "ls": e["lok_sabha_number"],
            "label": e["election_year_label"],
            "year": e["start_year"],
            "seatsInData": total_seats,
            "parties": [
                {"code": p, "seats": seats[p], "vote": round(votes[p] / total_votes * 100, 2) if total_votes else None}
                for p in top
            ],
            "others": total_seats - sum(seats[p] for p in top),
            "notes": e["notes"],
        })

    # ── 2009-2024 constituency results ───────────────────────────────────────
    def contests(label: str):
        q = db.execute(
            """SELECT s.state_name, c.pc_name, c.pc_number, c.constituency_id, cand.candidate_name, cand.sex,
                      p.party_name, r.votes, r.vote_share_pct, r.is_winner, r.is_uncontested, r.margin,
                      r.rank_in_constituency, r.category, dp.verification_status
               FROM results r JOIN elections e USING(election_id)
               JOIN constituencies c USING(constituency_id) JOIN states s USING(state_id)
               JOIN candidates cand USING(candidate_id) JOIN parties p USING(party_id)
               JOIN data_provenance dp ON dp.result_id = r.result_id
               WHERE e.election_year_label = ?
               ORDER BY c.constituency_id, COALESCE(r.votes, 0) DESC""",
            (label,),
        )
        by: dict[int, list[sqlite3.Row]] = defaultdict(list)
        for r in q:
            by[r["constituency_id"]].append(r)
        return by

    years = ["2009", "2014", "2019", "2024"]
    data = {y: contests(y) for y in years}

    def summarise(rows):
        st = state_name(rows[0]["state_name"])
        w = next((r for r in rows if r["is_winner"]), rows[0])
        ru = next((r for r in rows if not r["is_winner"]), None)
        total = sum(r["votes"] or 0 for r in rows)
        return {
            "state": st,
            "name": rows[0]["pc_name"].title(),
            "key": norm_pc(rows[0]["pc_name"]),
            "no": rows[0]["pc_number"],
            "winner": clean(w["candidate_name"]).title(),
            "party": party_code(w["party_name"]),
            "share": w["vote_share_pct"],
            "margin": w["margin"],
            "marginPct": round(w["margin"] / total * 100, 2) if w["margin"] and total else None,
            "runner": clean(ru["candidate_name"]).title() if ru else None,
            "runnerParty": party_code(ru["party_name"]) if ru else None,
            "uncontested": bool(w["is_uncontested"]),
            "rows": rows,
            "total": total,
        }

    summaries = {y: [summarise(rows) for rows in data[y].values()] for y in years}

    # Index earlier years for seat-history matching
    def group(st: str) -> str:
        return STATE_GROUP.get(st, st)

    index = {y: defaultdict(list) for y in years}
    for y in years:
        for s in summaries[y]:
            index[y][group(s["state"])].append(s)

    def match(seat, y, record=True):
        pool = index[y].get(group(seat["state"]), [])
        exact = [p for p in pool if p["key"] == seat["key"]]
        if exact:
            return exact[0]
        best = difflib.get_close_matches(seat["key"], [p["key"] for p in pool], n=1, cutoff=0.78)
        if best:
            hit = next(p for p in pool if p["key"] == best[0])
            if record:
                fuzzy.append({"seat": seat["name"], "state": seat["state"], "year": int(y), "matched": hit["name"]})
            return hit
        return None

    unmatched: Counter[str] = Counter()
    fuzzy: list[dict] = []
    seats_out = []
    for s in sorted(summaries["2024"], key=lambda x: (x["state"], x["no"] or 0)):
        cands = []
        others = 0
        for r in s["rows"]:
            if len(cands) < 6 and (r["votes"] or r["is_winner"]):
                cands.append({
                    "n": clean(r["candidate_name"]).title(),
                    "p": party_code(r["party_name"]),
                    "v": r["votes"],
                    "s": r["vote_share_pct"],
                })
            else:
                others += r["votes"] or 0
        hist = []
        matched = {}
        for y in ("2009", "2014", "2019"):
            m = match(s, y)
            if m is None:
                unmatched[y] += 1
                continue
            matched[y] = m
            hist.append({"y": int(y), "p": m["party"], "w": m["winner"], "s": m["share"], "mp": m["marginPct"]})
        w_row = next(r for r in s["rows"] if r["is_winner"])
        seats_out.append({
            # 2024 rows carry no PC number; 2009-2024 share the 2008 delimitation, so borrow it.
            "id": slug(f"{s['state']} {s['name']}"),
            "state": s["state"],
            "name": s["name"],
            "no": s["no"] or next((matched[y]["no"] for y in ("2019", "2014", "2009") if y in matched and matched[y]["no"]), None),
            "reserved": w_row["category"] if w_row["category"] in ("SC", "ST") else None,
            "winner": s["winner"],
            "party": s["party"],
            "share": s["share"],
            "margin": s["margin"],
            "marginPct": s["marginPct"],
            "runner": s["runner"],
            "runnerParty": s["runnerParty"],
            "uncontested": s["uncontested"],
            "totalVotes": s["total"],
            "nCandidates": len(s["rows"]),
            "verified": w_row["verification_status"],
            "candidates": cands,
            "otherVotes": others,
            "history": hist,
        })
    # 2024 rows carry no PC number. Numbers borrowed from 2019 hold where the 2008 delimitation
    # still applies; Assam (2023) and J&K (2022) were re-delimited, so they are set from the
    # 2024 ECI schedule, and seats there are flagged because their history crosses a boundary change.
    PC_2024 = {
        "Assam": ["Kokrajhar", "Dhubri", "Barpeta", "Darrang-Udalguri", "Guwahati", "Diphu", "Karimganj",
                  "Silchar", "Nagaon", "Kaziranga", "Sonitpur", "Lakhimpur", "Dibrugarh", "Jorhat"],
        "Jammu and Kashmir": ["Baramulla", "Srinagar", "Anantnag-Rajouri", "Udhampur", "Jammu"],
        "Ladakh": ["Ladakh"],
    }
    PC_OVERRIDE = {"Gadchiroli": 12}  # Gadchiroli-Chimur, Maharashtra
    for x in seats_out:
        if x["state"] in PC_2024:
            names = PC_2024[x["state"]]
            if x["name"] not in names:
                errors.append(f"{x['state']}: unexpected 2024 seat {x['name']}")
                continue
            x["no"] = names.index(x["name"]) + 1
            if x["state"] != "Ladakh":
                x["redelimited"] = True
        elif x["state"].startswith("Dadra") and "daman" in x["name"].lower():
            x["no"] = 2  # UTs merged in 2020: Dadra & Nagar Haveli is PC 1, Daman & Diu PC 2.
        elif x["name"] in PC_OVERRIDE:
            x["no"] = PC_OVERRIDE[x["name"]]
    seats_out.sort(key=lambda x: (x["state"], x["no"] or 999, x["name"]))

    # ── People: winners and runners-up 2009-2024 (name-based) ────────────────
    people: dict[tuple[str, str], dict] = {}
    for y in years:
        for s in summaries[y]:
            for r in s["rows"][:2]:
                nm = clean(r["candidate_name"]).title()
                key = (nm, group(s["state"]))
                rec = people.setdefault(key, {"name": nm, "state": s["state"], "contests": []})
                rec["contests"].append({
                    "y": int(y),
                    "pc": s["name"],
                    "p": party_code(r["party_name"]),
                    "v": r["votes"],
                    "s": r["vote_share_pct"],
                    "won": bool(r["is_winner"]),
                })
    people_out = sorted(people.values(), key=lambda p: (-len(p["contests"]), p["name"]))

    # ── Provenance ───────────────────────────────────────────────────────────
    sources = [dict(r) for r in db.execute("SELECT * FROM data_sources ORDER BY source_id")]
    status = {r[0]: r[1] for r in db.execute("SELECT verification_status, COUNT(*) FROM data_provenance GROUP BY 1")}
    by_source = [
        dict(r) for r in db.execute(
            """SELECT dp.source_id, dp.verification_status AS status, COUNT(*) AS n
               FROM data_provenance dp GROUP BY 1, 2 ORDER BY 1"""
        )
    ]
    verified = [
        dict(r) for r in db.execute(
            """SELECT election_year_label AS year, constituency_name AS pc, candidate_name AS candidate,
                      party_name AS party, votes, verification_status AS status
               FROM v_results_full WHERE verification_status IN ('verified')
               ORDER BY election_year_label DESC"""
        )
    ]
    coverage = [
        {"label": n["label"], "seatsInData": n["seatsInData"]} for n in national
    ]
    party_names = dict(PARTY_NAMES)
    provenance = {
        "partyNames": party_names,
        "built": date.today().isoformat(),
        "database": "lok_sabha_dataset/lok_sabha_elections.db",
        "rows": sum(status.values()),
        "status": status,
        "bySource": by_source,
        "sources": sources,
        "verifiedSamples": verified,
        "coverage": coverage,
        "matching": {"unmatched2024Seats": dict(unmatched), "fuzzyMatches": fuzzy},
    }

    # ── Forecast calibration and back-test ───────────────────────────────────
    # Uncertainty for the forecast is measured, not assumed: how much the BJP-minus-INC lead
    # moved between consecutive elections nationally, by state and by seat. The back-test
    # asks how well simple models would have called each past election's seats.
    def shares(s) -> dict[str, float]:
        out: dict[str, float] = defaultdict(float)
        if not s["total"]:
            return out
        for r in s["rows"]:
            out[party_code(r["party_name"])] += (r["votes"] or 0) / s["total"] * 100
        return out

    def rms(xs):
        return (sum(x * x for x in xs) / len(xs)) ** 0.5 if xs else 0.0

    def std(xs):
        if len(xs) < 2:
            return 0.0
        m = sum(xs) / len(xs)
        return (sum((x - m) ** 2 for x in xs) / (len(xs) - 1)) ** 0.5

    transitions = [("2009", "2014"), ("2014", "2019"), ("2019", "2024")]
    calib_rows, backtest = [], []
    state_comp_all, seat_comp_all, other_comp_all = [], [], []
    for y0, y1 in transitions:
        pairs = []
        for s1 in summaries[y1]:
            if s1["uncontested"] or not s1["total"]:
                continue
            s0 = match(s1, y0, record=False)
            if s0 and s0["total"] and not s0["uncontested"]:
                pairs.append((s0, s1, shares(s0), shares(s1)))
        # Lead swing, seats where BJP and INC both stood in both years
        leads = []
        for s0, s1, a, b in pairs:
            if all(k in d for d in (a, b) for k in ("BJP", "INC")):
                d_lead = (b["BJP"] - b["INC"]) - (a["BJP"] - a["INC"])
                d_oth = (100 - b["BJP"] - b["INC"]) - (100 - a["BJP"] - a["INC"])
                leads.append((s1["state"], d_lead, d_oth))
        nat = sum(x[1] for x in leads) / len(leads)
        by_state = defaultdict(list)
        for st, d, o in leads:
            by_state[st].append((d, o))
        st_mean = {st: (sum(d for d, _ in v) / len(v), sum(o for _, o in v) / len(v)) for st, v in by_state.items() if len(v) >= 3}
        state_comp = [m[0] - nat for st, m in st_mean.items() for _ in by_state[st]]  # seat-weighted
        seat_comp = [d - st_mean[st][0] for st, d, _ in leads if st in st_mean]
        other_comp = [o - st_mean[st][1] for st, _, o in leads if st in st_mean]
        state_comp_all += state_comp
        seat_comp_all += seat_comp
        other_comp_all += other_comp
        calib_rows.append({"from": int(y0), "to": int(y1), "seats": len(leads), "nationalLeadSwing": round(nat, 2),
                           "stateSd": round(std(state_comp), 2), "seatSd": round(std(seat_comp), 2)})

        # Back-test over all matched seats, party level
        def acc(pred):
            hits = sum(1 for (s0, s1, a, b), p in zip(pairs, pred) if p == s1["party"])
            return round(hits / len(pairs) * 100, 1)

        persist = [s0["party"] for s0, *_ in pairs]
        nat_tot0, nat_tot1 = defaultdict(float), defaultdict(float)
        st_tot0, st_tot1 = defaultdict(lambda: defaultdict(float)), defaultdict(lambda: defaultdict(float))
        st_n0, st_n1 = Counter(), Counter()
        for s0, s1, a, b in pairs:
            for k, v in a.items():
                nat_tot0[k] += v * s0["total"]; st_tot0[s1["state"]][k] += v * s0["total"]
            for k, v in b.items():
                nat_tot1[k] += v * s1["total"]; st_tot1[s1["state"]][k] += v * s1["total"]
            st_n0[s1["state"]] += s0["total"]; st_n1[s1["state"]] += s1["total"]
        T0, T1 = sum(s0["total"] for s0, *_ in pairs), sum(s1["total"] for _, s1, *_ in pairs)

        def swing_pred(scope):
            out = []
            for s0, s1, a, b in pairs:
                if scope == "national":
                    d = {k: nat_tot1.get(k, 0) / T1 - nat_tot0.get(k, 0) / T0 for k in a}
                else:
                    st = s1["state"]
                    d = {k: st_tot1[st].get(k, 0) / st_n1[st] - st_tot0[st].get(k, 0) / st_n0[st] for k in a}
                out.append(max(a, key=lambda k: a[k] + d[k]))
            return out

        def bjp(pred):
            return sum(1 for p in pred if p == "BJP")

        actual_bjp = sum(1 for _, s1, *_ in pairs if s1["party"] == "BJP")
        nat_pred, st_pred = swing_pred("national"), swing_pred("state")
        backtest.append({
            "from": int(y0), "to": int(y1), "seats": len(pairs),
            "persistence": acc(persist), "nationalSwing": acc(nat_pred), "stateSwing": acc(st_pred),
            "bjpActual": actual_bjp, "bjpPersistence": bjp(persist), "bjpNationalSwing": bjp(nat_pred), "bjpStateSwing": bjp(st_pred),
        })

    lead_hist = []
    for n in national:
        if n["year"] >= 2004:
            v = {p["code"]: p["vote"] for p in n["parties"]}
            lead_hist.append({"year": n["year"], "lead": round(v.get("BJP", 0) - v.get("INC", 0), 2)})
    nat_swings = [b["lead"] - a["lead"] for a, b in zip(lead_hist, lead_hist[1:])]
    forecast = {
        "built": date.today().isoformat(),
        "sigma": {
            "national": round(rms(nat_swings), 2),
            "state": round(rms(state_comp_all), 2),
            "seat": round(rms(seat_comp_all), 2),
            "other": round(rms(other_comp_all), 2),
        },
        "leadHistory": lead_hist,
        "calibration": calib_rows,
        "backtest": backtest,
    }

    # ── Validation ───────────────────────────────────────────────────────────
    n24 = next(n for n in national if n["label"] == "2024")
    p24 = {p["code"]: p["seats"] for p in n24["parties"]}
    expect = {"BJP": 240, "INC": 99, "SP": 37, "AITC": 29, "DMK": 22, "TDP": 16, "JD(U)": 12, "SS(UBT)": 9, "NCP(SP)": 8}
    for k, v in expect.items():
        if p24.get(k) != v:
            errors.append(f"2024 {k}: expected {v}, got {p24.get(k)}")
    if len(seats_out) != 543:
        errors.append(f"2024 seats: expected 543, got {len(seats_out)}")
    if sum(1 for s in seats_out if s["uncontested"]) != 1:
        errors.append("2024: expected exactly one uncontested seat (Surat)")
    for label, exp in (("2019", {"BJP": 303, "INC": 52}), ("2014", {"BJP": 282, "INC": 44}), ("2009", {"INC": 206, "BJP": 116})):
        nat = {p["code"]: p["seats"] for p in next(n for n in national if n["label"] == label)["parties"]}
        for k, v in exp.items():
            if nat.get(k) != v:
                errors.append(f"{label} {k}: expected {v}, got {nat.get(k)}")
    bjp_vote = next(p["vote"] for p in n24["parties"] if p["code"] == "BJP")
    if not 35.5 < bjp_vote < 37.5:
        errors.append(f"2024 BJP vote share out of range: {bjp_vote}")
    # The app ships a compiled 2024 state table (src/data/elections.ts) for instant first paint.
    # It must agree with the database seat for seat.
    ts = (ROOT / "src" / "data" / "elections.ts").read_text(encoding="utf-8")
    db_states: dict[str, Counter[str]] = defaultdict(Counter)
    for s in seats_out:
        db_states[s["state"]][s["party"]] += 1
    for m in re.finditer(r"name: '([^']+)'.*?seats: (\d+), r2024: \{([^}]*)\}", ts):
        compiled = {k: int(v) for k, v in re.findall(r"'?([A-Za-z()]+)'?: (\d+)", m.group(3))}
        if dict(db_states.get(m.group(1), {})) != compiled:
            errors.append(f"elections.ts disagrees with database for {m.group(1)}")
    for y, n in unmatched.items():
        if n > 25:
            errors.append(f"Seat history: {n} seats of 2024 unmatched in {y}")

    ids = Counter(x["id"] for x in seats_out)
    if len(ids) != len(seats_out):
        errors.append(f"Seat ids not unique: {[k for k, n in ids.items() if n > 1][:5]}")
    no_num = [x["name"] for x in seats_out if x["no"] is None]
    if no_num:
        errors.append(f"{len(no_num)} seats have no constituency number")
    by_state_no = Counter((x["state"], x["no"]) for x in seats_out if x["no"] is not None)
    if any(n > 1 for n in by_state_no.values()):
        errors.append(f"Duplicate constituency numbers: {[k for k, n in by_state_no.items() if n > 1][:5]}")
    if errors:
        print("VALIDATION FAILED", *errors, sep="\n  ", file=sys.stderr)
        return 1

    def dump(name, obj):
        p = OUT / name
        p.write_text(json.dumps(obj, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        print(f"  {name:18} {p.stat().st_size / 1024:7.1f} KB")

    print("Wrote public/data:")
    dump("national.json", national)
    dump("seats-2024.json", seats_out)
    dump("people.json", people_out)
    dump("provenance.json", provenance)
    dump("forecast.json", forecast)
    print(f"Validation passed. 2024 BJP vote share (computed): {bjp_vote}%. Unmatched seat history: {dict(unmatched)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
