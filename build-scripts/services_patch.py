#!/usr/bin/env python3
"""Extend the services block from four cards to his eight, in the original's own markup."""
import glob
import json
import os
import re

OUT = "/tmp/build/Aperture"
DATA = json.load(open("/tmp/services.json", encoding="utf-8"))["services"]
ORIGINAL_IMAGES = {
    "service-web-dev.jpg",
    "service-full-stack.jpg",
    "service-ui-redesign.jpg",
    "service-dashboard.jpg",
}


def jstr(v):
    return json.dumps(v, ensure_ascii=False)


def patch_js():
    path = glob.glob(os.path.join(OUT, "_next/static/chunks/app/page-*.js"))[0]
    js = open(path, encoding="utf-8").read()

    start = js.find('[{id:"web-dev"')
    assert start > 0, "services array not found"
    depth = 0
    end = None
    for j in range(start, len(js)):
        if js[j] == "[":
            depth += 1
        elif js[j] == "]":
            depth -= 1
            if depth == 0:
                end = j
                break
    assert end, "services array end not found"

    items = []
    for s in DATA:
        items.append(
            "{id:%s,roman:%s,number:%s,title:%s,expandedTitle:%s,description:%s,intro:%s,details:%s,capabilities:%s,previewLabel:%s}"
            % (
                jstr(s["id"]), jstr(s["roman"]), jstr(s["number"]), jstr(s["title"]),
                jstr(s["expandedTitle"]), jstr(s["description"]), jstr(s["intro"]),
                jstr(s["details"]),
                "[" + ",".join(jstr(c) for c in s["capabilities"]) + "]",
                jstr(s["previewLabel"]),
            )
        )
    js = js[:start] + "[" + ",".join(items) + "]" + js[end + 1:]

    # add a visual branch for the four new service ids, keeping the original chain intact
    extra = [s for s in DATA if s["image"] not in ORIGINAL_IMAGES]
    if extra:
        marker = ':(0,a.jsx)("img",{src:"/images/service-dashboard.jpg"'
        idx = js.find(marker)
        assert idx > 0, "visual chain tail not found"
        chain = ""
        for s in extra:
            chain += ': "%s"===t?(0,a.jsx)("img",{src:"/images/%s",alt:"%s",className:"service-visual-img",loading:"lazy"})' % (
                s["id"], s["image"], s["alt"],
            )
        js = js[:idx] + chain + js[idx:]

    open(path, "w", encoding="utf-8").write(js)
    print("js: services array replaced (%d items), %d visual branches added" % (len(DATA), len(extra)))


def patch_html():
    path = os.path.join(OUT, "index.html")
    html = open(path, encoding="utf-8").read()
    blocks = re.findall(r'<article data-service-index="\d".*?</article>', html)
    if len(blocks) != 4:
        print("WARN: expected 4 service articles, found %d" % len(blocks))
        return

    def article(s, idx):
        return (
            '<article data-service-index="%d" class="service-card service-card--step-%d">'
            '<button type="button" class="service-card-btn" aria-label="Open %s details">'
            '<div class="service-card-top"><h3 class="service-card-title">%s</h3>'
            '<span class="service-card-num">( <!-- -->%s<!-- --> — 08 )</span></div>'
            '<div class="service-card-middle"><p class="service-card-desc">%s</p></div>'
            '<div class="service-card-bottom"><span class="service-card-more"><span class="service-card-more-text">Read more</span>'
            '<span class="service-card-arrow" aria-hidden="true">↗</span></span>'
            '<div class="service-card-visual"><img src="/images/%s" alt="%s" class="service-visual-img" loading="lazy"/></div>'
            "</div></button></article>"
            % (idx, s["step"], s["title"], s["title"], s["number"], s["description"], s["image"], s["alt"])
        )

    new_markup = "".join(article(s, i) for i, s in enumerate(DATA))
    first = html.find(blocks[0])
    last = html.find(blocks[3]) + len(blocks[3])
    html = html[:first] + new_markup + html[last:]
    open(path, "w", encoding="utf-8").write(html)
    print("html: eight service cards written")


if __name__ == "__main__":
    patch_js()
    patch_html()
