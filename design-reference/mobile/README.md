# 9Basta — mobile view

Phone versions of every page, plus the menu and Gathri (opens as a bottom sheet).

| Mobile page | Desktop page |
|---|---|
| Home.dc.html | ../Home-desktop-v2/HomeMustard.dc.html |
| Menu.dc.html | (opens from the ☰ button) |
| Shop.dc.html | ../Shop — category & filters-html/Shop.dc.html |
| Product.dc.html | ../Product + builder — Core 22L-html/Product.dc.html |
| Klub.dc.html | ../Klub — join, vote, chapters-html/Klub.dc.html |

How the switch works: a small script at the top of each page checks the screen.
Screens 820px wide or less go to mobile/, wider screens go to the desktop folders.
Add `?view=desktop` or `?view=mobile` to any URL to force one view for the rest of the visit
(the "View desktop site" link in the mobile footer does this).

Design reference only, same as the desktop folders: not production code.
