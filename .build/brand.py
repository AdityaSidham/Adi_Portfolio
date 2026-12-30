# -*- coding: utf-8 -*-
"""The logo and icons. The logo is the AS monogram, traced from the original artwork.
Every icon is drawn on a 24 grid with the same round joints and carries one lit dot."""

VIEW = "205 458 852 408"
AS = "M219 859L286 859Q291.7 859 294.5 855L357.5 765Q360.3 761 366 761L593.8 761L610.5 803.5C622.2 833.3 665 858 705 858L887 858C949.7 858 1010 796.75 1010 733C1010 661.8 964.5 620 887 620L747 620A43.25 43.25 0 0 1 703.75 577.25A43.25 43.25 0 0 1 747 534L1008.5 534Q1013.7 534 1016.2 529.7L1049.4 471.5Q1052.9 465.5 1046 465.5L746.5 465.5A113.5 113.5 0 0 0 633 579A113.5 113.5 0 0 0 746.5 692.5L887 691.5A45 47.25 0 0 1 932 738.75A45 47.25 0 0 1 887 786L716 786C694 786 678.5 774.4 675.5 767L564.4 496.6A54.25 54.25 0 0 0 469.9 486.1L217.5 845Q207.7 859 219 859ZM509.6 546L569.3 698.5L405.1 698.5Z"
# The pen that draws it: one line up the A, down into the S and out along its top, then the A's bar.
PEN = "M241 885 518 474 609 700 640.3 778Q657.9 822 700 822H887A83.25 83.25 0 0 0 970.25 739A83.25 83.25 0 0 0 887 655.75H746.5A77.25 77.25 0 0 1 669.25 578.25A77.25 77.25 0 0 1 746.5 501H1065"
BAR = "M335 730.5H628"


def mark(cls="monogram", live=""):
    """The monogram in the text color. With live (an id suffix) it draws itself in lamp light
    when the page opens, then settles to the text color, and a glint crosses it on hover."""
    ink = '<path class="as-ink" fill-rule="evenodd" d="%s"/>' % AS
    if not live:
        return '<svg class="%s" viewBox="%s" aria-hidden="true" focusable="false">%s</svg>' % (cls, VIEW, ink)
    m, c, g = "as-m-" + live, "as-c-" + live, "as-g-" + live
    return ('<svg class="%s draw" viewBox="%s" aria-hidden="true" focusable="false"><defs>'
            '<mask id="%s"><path class="as-pen" pathLength="1" d="%s"/><path class="as-pen as-bar" pathLength="1" d="%s"/></mask>'
            '<clipPath id="%s"><path clip-rule="evenodd" d="%s"/></clipPath>'
            '<linearGradient id="%s"><stop offset="0" stop-color="#FFB31F" stop-opacity="0"/><stop offset=".5" stop-color="#FFB31F"/><stop offset="1" stop-color="#FFB31F" stop-opacity="0"/></linearGradient></defs>'
            '%s<path class="as-glow" fill-rule="evenodd" mask="url(#%s)" d="%s"/>'
            '<g clip-path="url(#%s)"><path class="as-sheen" fill="url(#%s)" d="M0 440H170L60 900H-110Z"/></g></svg>') % (cls, VIEW, m, PEN, BAR, c, AS, g, ink, m, AS, c, g)


def tile(size=64, radius=14):
    """The app icon: always the night tile, so it reads on any browser tab."""
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="%d" height="%d"><rect width="64" height="64" rx="%s" fill="#241640"/>'
            '<path fill="#FFF" fill-rule="evenodd" transform="translate(7 20.03) scale(.05869) translate(-205 -458)" d="%s"/></svg>' % (size, size, radius, AS))


# paths, then the lit dot as "x y r"
ICONS = {
    "mail": ("M3.500 6.500h17v11.500h-17zM3.500 7l8.500 6.500L20.500 7", "18.500 17.800 2.100"),
    "phone": ("M8 2.800h8a1 1 0 0 1 1 1v16.400a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V3.800a1 1 0 0 1 1-1zM10.500 5.500h3", "12 18 1.500"),
    "resume": ("M6 2.800h8.500L19 7.300v13.900H6zM14.200 3v4.600H19M9 12h7M9 15.500h4", "15.800 15.700 1.600"),
    "book": ("M12 6.500C10 4.700 7 4.300 3.500 4.500v13.800c3.500-.2 6.500.2 8.500 2 2-1.800 5-2.200 8.500-2V4.500C17 4.300 14 4.700 12 6.500zM12 6.500v13.300", "16.300 9.800 1.600"),
    "code": ("M8 6.500 2.800 12 8 17.500M16 6.500l5.200 5.500L16 17.500M13.600 4.500l-3.200 15", "12 12 1.700"),
    "camera": ("M3 8h4l1.700-2.500h6.600L17 8h4v11.500H3zM12 17a3.600 3.600 0 1 0 0-7.200 3.600 3.600 0 0 0 0 7.200z", "18 10.800 1.200"),
    "copy": ("M8.500 8.500h11.700v11.700H8.500zM15.500 8.500V3.800H3.800v11.700h4.700", "14.400 14.400 1.600"),
    "model": ("M12 7.200v4.300M12 12.500l-5 3.900M12 12.500l5 3.900M12 7.200a2.200 2.200 0 1 0 0-4.400 2.200 2.200 0 0 0 0 4.400zM5.200 19.900a2.200 2.200 0 1 0 0-4.400 2.200 2.200 0 0 0 0 4.400zM18.800 19.900a2.200 2.200 0 1 0 0-4.400 2.200 2.200 0 0 0 0 4.400z", "12 12.500 2.200"),
    "stack": ("M3 7.500 12 3l9 4.500-9 4.500zM3 12l9 4.500 9-4.500M3 16.500 12 21l9-4.500", "12 7.500 1.500"),
    "chart": ("M3.500 3.500v17h17M8 16.500v-4M12.500 16.500v-7M17 16.500v-5", "17 7.500 2"),
    "chip": ("M6.500 6.500h11v11h-11zM9.500 6.500V3M14.500 6.500V3M9.500 21v-3.500M14.500 21v-3.500M6.500 9.500H3M6.500 14.500H3M21 9.500h-3.500M21 14.500h-3.500", "12 12 2"),
    "play": ("M7 4.500v15l12-7.500z", "7 19.500 1.900"),
    "stop": ("M6 5.500h13v13H6z", "6 18.500 1.900"),
    "pause": ("M7 4.500h3v15H7zM14 4.500h3v15h-3z", "15.500 19.500 1.900"),
    "send": ("M3.500 11.500 20.500 4 14 20.500l-3-6.500zM11 14l9.500-10", "11 14 1.700"),
}
GITHUB = "M8 0c4.420 0 8 3.580 8 8a8.013 8.013 0 0 1-5.450 7.590c-.4.080-.55-.17-.55-.38 0-.27.010-1.130.010-2.200 0-.75-.25-1.230-.54-1.480 1.780-.2 3.650-.88 3.650-3.950 0-.88-.31-1.590-.82-2.150.080-.2.360-1.020-.080-2.120 0 0-.67-.22-2.200.820-.64-.18-1.320-.27-2-.27-.68 0-1.360.090-2 .27-1.530-1.030-2.200-.82-2.200-.82-.44 1.100-.16 1.920-.080 2.120-.51.560-.82 1.280-.82 2.150 0 3.060 1.860 3.750 3.640 3.950-.23.200-.44.550-.51 1.070-.46.210-1.610.550-2.330-.66-.15-.24-.6-.83-1.230-.82-.67.010-.27.380.010.530.340.190.730.900.820 1.130.160.450.680 1.310 2.690.940 0 .670.010 1.300.010 1.490 0 .210-.15.450-.55.380A7.995 7.995 0 0 1 0 8c0-4.420 3.580-8 8-8Z"


def icon(name):
    if name == "github":
        return '<svg class="ico solid" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="%s"/></svg>' % GITHUB
    if name == "linkedin":
        return '<svg class="ico solid" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill-rule="evenodd" d="M4 2.500h16A1.500 1.500 0 0 1 21.500 4v16a1.500 1.500 0 0 1-1.500 1.500H4A1.500 1.500 0 0 1 2.500 20V4A1.500 1.500 0 0 1 4 2.500zM5.500 9.800v8.700h2.900V9.800zM6.950 5.500a1.700 1.700 0 1 0 0 3.400 1.700 1.700 0 0 0 0-3.400zM10.200 9.800v8.700h2.900v-4.600c0-1.300.5-2.100 1.500-2.100s1.400.8 1.400 2.100v4.600h2.900v-5c0-2.600-1.300-3.900-3.200-3.900-1.300 0-2.100.6-2.600 1.400V9.800z"/></svg>'
    d, dot = ICONS[name]
    x, y, r = dot.split()
    return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="%s"/><circle cx="%s" cy="%s" r="%s"/></svg>' % (d, x, y, r)
