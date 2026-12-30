#!/usr/bin/env python3
"""Render index.html. Run: node .build/bench.mjs && node .build/backdrops.mjs && python3 .build/build_index.py
Then build_projects.py, which also writes the files that depend on every page: _headers and sitemap.xml"""
import pathlib, sys
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import parts


def main():
    ratios, tables, models = parts.bench()
    t = parts.read("index_template.html")
    for k, v in {
        "LD": parts.read("ld.json").replace("{{SITE}}", parts.SITE), "HEAD": parts.HEAD, "HEADER": parts.header(), "FOOTER": parts.FOOTER,
        "PICKS": parts.picks(), "MARKS": parts.marks(), "AGAIN": parts.AGAIN, "RATIOS": ratios, "TABLES": tables, "MODELS": models, "CONTACT_LIST": parts.read("contact_list.html"),
        "PHONE": parts.PHONE, "PHONE_TABS": parts.PHONE_TABS, "DEMO_APP": parts.APP, "CAMERA": parts.CAMERA, "DEMO_QUERY": parts.query(),
        "TRAYS": parts.TRAYS, "TOOLS": parts.art("tools"), "HILLS": parts.art("hills"), "V": parts.V, "SITE": parts.SITE,
    }.items():
        t = t.replace("{{%s}}" % k, v)
    assert "{{" not in t, t[t.index("{{"):t.index("{{") + 60]
    t = parts.finish(t)
    (HERE.parent / "index.html").write_text(t + "\n", encoding="utf-8")
    print("wrote index.html", len(t))


if __name__ == "__main__":
    main()
