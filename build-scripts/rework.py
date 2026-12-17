#!/usr/bin/env python3
"""Rework the mirrored original into Dilux Lane's own personal portfolio ("Aperture").

Reads /tmp/mirror (pristine original build) and writes /tmp/build/Aperture.
Idempotent. Services cards are handled separately (SERVICES below) because the
eight-card copy still needs sign-off.
"""
import glob
import json
import os
import re
import shutil

SRC = "/tmp/mirror"
OUT = "/tmp/build/Aperture"
BASE = "https://aperture-website-zyberlane.vercel.app"

IDENTITY = "Dilux Lane — AI-Native Builder & Explorer"

# card id -> (title, href) for the project wall, in wall order
WALL = [
    ("echo-anatomy", "AFTERFORM", "https://afterform-website-zyberlane.vercel.app/"),
    ("julian-vance", "FRUITIVO", "https://fruitivo-website-zyberlane.vercel.app/"),
    ("jm-portfolio", "XIA FASHION", "https://xia-fashion-website-zyberlane.vercel.app/"),
    ("echo-studio", "GHOST RIDER", "https://ghost-rider-website-zyberlane.vercel.app/"),
    ("mocha-miso", "AARADHYA", "https://aaradhya-website-zyberlane.vercel.app/"),
    ("echo-explore", "KINGFISHER", "https://kingfisher-website-zyberlane.vercel.app/"),
    ("jishnu-pill", "LUMERA", "https://lumera-website-zyberlane.vercel.app/"),
    ("luka-editorial", "SEDILE", "https://sedile-website-zyberlane.vercel.app/"),
]

OLD_TITLES = {
    "echo-anatomy": "ECHO — ANATOMY",
    "julian-vance": "JULIAN VANCE",
    "jm-portfolio": "JM — CREATIVE DEV",
    "echo-studio": "ECHO STUDIO",
    "mocha-miso": "MOCHA & MISO",
    "echo-explore": "ECHO — PORTFOLIO V2",
    "jishnu-pill": "JISHNU MONDAL",
    "luka-editorial": "LUKA",
}

# manifesto: original markup carries seven lines with inline thumbnails
MANIFESTO = [
    ('<span class="about-w-light">I BUILD AND SHIP </span>', '<span class="about-w-light">TURNING IDEAS INTO </span>'),
    ('<span class="about-w-bold">DIGITAL PRODUCTS FROM</span>', '<span class="about-w-bold">DIGITAL EXPERIENCES</span>'),
    ('<span class="about-w-bold"> WEB EXPERIENCES </span>', '<span class="about-w-bold"> I BUILD </span>'),
    ('<span class="about-w-light">TO</span>', '<span class="about-w-light">WITH AI</span>'),
    ('<span class="about-w-bold">APPLICATION SECURITY</span>', '<span class="about-w-bold">EXPLORING WHAT TECHNOLOGY</span>'),
    ('<span class="about-w-light">TURNING </span>', '<span class="about-w-light">CAN BECOME </span>'),
    ('<span class="about-w-bold">COMPLEX IDEAS </span>', '<span class="about-w-bold"></span>'),
    ('<span class="about-w-light">INTO SCALABLE</span>', '<span class="about-w-light">BUILDING BEYOND</span>'),
    ('<span class="about-w-light">SOFTWARE</span>', '<span class="about-w-light">THE EXPECTED</span>'),
]

MANIFESTO_JS = [
    ('children:"I BUILD AND SHIP "', 'children:"TURNING IDEAS INTO "'),
    ('children:"DIGITAL PRODUCTS FROM"', 'children:"DIGITAL EXPERIENCES"'),
    ('children:" WEB EXPERIENCES "', 'children:" I BUILD "'),
    ('className:"about-w-light",children:"TO"', 'className:"about-w-light",children:"WITH AI"'),
    ('children:"APPLICATION SECURITY"', 'children:"EXPLORING WHAT TECHNOLOGY"'),
    ('children:"TURNING "', 'children:"CAN BECOME "'),
    ('children:"COMPLEX IDEAS "', 'children:""'),
    ('children:"INTO SCALABLE"', 'children:"BUILDING BEYOND"'),
    ('children:"SOFTWARE"', 'children:"THE EXPECTED"'),
]

TEXT = [
    # identity (entity-encoded variants first: the markup escapes "&")
    ("Jishnu Mondal — Full-Stack Developer &amp; Security Engineer (ECHO BUILDS)", IDENTITY),
    ("Jishnu Mondal — Full-Stack Developer &amp; Security Engineer", IDENTITY),
    ("Software Developer Intern at Inamigos Foundation (June–August 2026) &amp; freelance creator at ",
     "Founder of Zyberlane, an independent technology and innovation brand focused on digital experiences, creative solutions and intelligent systems. "),
    ("@echo__builds", "Dilux Lane"),
    ("@Jishn8m", ""),
    ("@Jishnu09-siuu", ""),
    ("Jishnu Mondal — Full-Stack Developer & Security Engineer (ECHO BUILDS)", IDENTITY),
    ("Jishnu Mondal — Full-Stack Developer & Security Engineer", IDENTITY),
    ("Jishnu Mondal — Full-Stack Developer", IDENTITY),
    ("ECHO BUILDS — Jishnu Mondal", "Dilux Lane"),
    ("Jishnu Mondal", "Dilux Lane"),
    # about paragraph -> his own bio (Kinetic + Creative Portfolio wording)
    (
        "Software Developer Intern at Inamigos Foundation (June–August 2026) & freelance creator at ",
        "Founder of Zyberlane, an independent technology and innovation brand focused on digital experiences, creative solutions and intelligent systems. ",
    ),
    (
        "focused on full-stack development (React, Next.js, REST APIs) and application security — building ",
        "I build with AI: I start with an idea, prompt the build, then test and refine until the page feels right on a phone. That loop is how I learned to make sites, motion and small apps, and I ship the work in the open. Selected builds: ",
    ),
    (
        "while growing a 5,000+ follower developer community around full-stack engineering, AI architecture, and emerging tech.",
        "",
    ),
    ("Vexore", "Afterform"),
    ("Project SAGE", "Lumera"),
    ("KolkataJobMap", "Fruitivo"),
    # services support copy -> his own lines
    (
        "I design and engineer modern web applications, full-stack systems, and refined digital interfaces built for speed and clarity.",
        "I explore the intersection of artificial intelligence, creativity and engineering, turning imagination into experiences and ideas into systems.",
    ),
    (
        "Every build combines clean architecture, responsive craft, and security-first thinking — turning complex ideas into reliable products.",
        "I take an idea to a working site with AI in the loop: the interface, the motion and the launch.",
    ),
    ("Recognition matters, but the work comes first.", "Make it useful. Make it feel good. Then add a little unexpected."),
    # footer
    ("Your full-stack &amp;<br/>security partner", "AI-native builder &amp;<br/>explorer"),
    ('children:["Your full-stack &",(0,a.jsx)("br",{}),"security partner"]', 'children:["AI-native builder &",(0,a.jsx)("br",{}),"explorer"]'),
    ("Your full-stack &<br/>security partner", "AI-native builder &<br/>explorer"),
    # counter
    ("01 — 06", "01 — 08"),
    # footer wordmark
    ('service-card-num",children:["( ",e.number," — 04 )"]', 'service-card-num",children:["( ",e.number," — 08 )"]'),
    ('"JISHNU".split("")', '"DILUX".split("")'),
    # card titles
    *[(OLD_TITLES[i], t) for i, t, _ in WALL],
    *[(OLD_TITLES[i].replace("&", "&amp;"), t) for i, t, _ in WALL],
]


def patch(text, is_html):
    for old, new in TEXT:
        text = text.replace(old, new)
    if is_html:
        text = text.replace("https://jishnu-mondal.web.app", BASE)
        # footer wordmark chars: six letters -> five
        text = re.sub(
            r'<span class="footer-wordmark">.*?</span></span>',
            '<span class="footer-wordmark">'
            + "".join(f'<span class="footer-wordmark-char">{c}</span>' for c in "DILUX")
            + "</span>",
            text,
            count=1,
        )
        for old, new in MANIFESTO:
            text = text.replace(old, new)
    else:
        for old, new in MANIFESTO_JS:
            text = text.replace(old, new)
        for cid, _t, href in WALL:
            text = re.sub(
                r'(\{id:"%s",title:"[^"]*",video:"[^"]*",mobileVideo:"[^"]*",poster:"[^"]*",href:)"[^"]*"' % cid,
                r'\1"%s"' % href,
                text,
            )
    return text


def copy_assets():
    # his images, same filenames so no markup changes are needed
    swaps = {
        "portrait-72589d.webp": "/tmp/him/portrait-1080.webp",
        "about-1.jpg": "/tmp/him/c-frame-01.jpg",
        "about-2.jpg": "/tmp/him/c-pDhTHLE6FAiKwM6xt1aF03h6bA.png",
        "about-3.jpg": "/tmp/him/c-0IiZ0QxOY1cY7Ny6HXC47Rphk8.png",
        "chess-showcase.jpg": "/tmp/him/c-showreel-thumb.jpg",
        "service-web-dev.jpg": "/tmp/him/c-theyyam-thumb.jpg",
        "service-full-stack.jpg": "/tmp/him/c-samadhanam-thumb.jpg",
        "service-ui-redesign.jpg": "/tmp/him/c-NBR1nGYBYvNdSch2MmY1gYDqUxg.jpeg",
        "service-dashboard.jpg": "/tmp/him/c-YNwUpVMnxy7LhG6T9c4WMRWqek.jpeg",
        "service-5.jpg": "/tmp/him/service-5.jpg",
        "service-6.jpg": "/tmp/him/service-6.jpg",
        "service-7.jpg": "/tmp/him/service-7.jpg",
        "service-8.jpg": "/tmp/him/service-8.jpg",
    }
    for name, src in swaps.items():
        dst = os.path.join(OUT, "images", name)
        if os.path.exists(src):
            shutil.copyfile(src, dst)

    clips = ["afterform", "fruitivo", "xia-fashion", "ghost-rider", "aaradhya", "kingfisher", "lumera", "sedile"]
    for i, clip in enumerate(clips, start=1):
        d = f"/tmp/clips/out/{clip}-d.mp4"
        m = f"/tmp/clips/out/{clip}-m.mp4"
        p = f"/tmp/clips/out/{clip}.jpg"
        for src, dst in [
            (d, f"videos/opt/proj-{i}.mp4"),
            (m, f"videos/mobile/proj-{i}.mp4"),
            (p, f"videos/posters/proj-{i}.jpg"),
        ]:
            if os.path.exists(src):
                shutil.copyfile(src, os.path.join(OUT, dst))


def main():
    keep = os.path.join(OUT, "assets")
    tmp_assets = "/tmp/aperture-assets"
    shutil.rmtree(tmp_assets, ignore_errors=True)
    if os.path.isdir(keep):
        shutil.copytree(keep, tmp_assets)
    shutil.rmtree(OUT, ignore_errors=True)
    shutil.copytree(SRC, OUT)
    if os.path.isdir(tmp_assets):
        shutil.copytree(tmp_assets, keep)

    html_path = os.path.join(OUT, "index.html")
    js_path = glob.glob(os.path.join(OUT, "_next/static/chunks/app/page-*.js"))[0]

    html = open(html_path, encoding="utf-8").read()
    js = open(js_path, encoding="utf-8").read()
    html = patch(html, True)
    js = patch(js, False)

    # our credit layer
    if 'credit.css' not in html:
        html = html.replace("</head>", '<link rel="stylesheet" href="/assets/zyberlane/credit.css"/></head>', 1)
        html = html.replace("</body>", '<script src="/assets/zyberlane/credit.js" defer></script></body>', 1)

    open(html_path, "w", encoding="utf-8").write(html)
    open(js_path, "w", encoding="utf-8").write(js)
    copy_assets()

    leftovers = re.findall(r"Jishnu|jishnu|ECHO|echo__|Jishn8m", html + js)
    print(json.dumps({"leftovers": sorted(set(leftovers)), "count": len(leftovers)}, indent=1))


if __name__ == "__main__":
    main()
