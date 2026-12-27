# Regression before every release

On the test environment. Takes about 1.5 days with two people. Do ALL of it.

| No | What | How | Should be | Minutes | Browsers |
| --- | --- | --- | --- | --- | --- |
| M1 | Guest order | Order one blue mug to Belgium as a guest | Thank-you page, total 17.45 | 15 | Chrome, Firefox, Safari, Edge |
| M2 | Shipping NL | Order one blue mug to the Netherlands | Total 18.45 | 15 | Chrome, Firefox, Safari, Edge |
| M3 | Shipping FR | Order one blue mug to France | Total 21.45 | 15 | Chrome, Firefox, Safari, Edge |
| M4 | Free shipping | Order two desk lamps to France | No shipping costs | 15 | Chrome |
| M5 | Voucher | Add a desk lamp and use SPRING10 | 4.00 off | 10 | Chrome, Safari |
| M6 | Voucher too low | Add a blue mug and use SPRING10 | Message about a larger order | 10 | Chrome |
| M7 | Search | Type "mug" in the search field | Three mugs | 5 | Chrome, Firefox, Safari, Edge |
| M8 | Search nothing | Type "sofa" | No suggestions, no error | 5 | Chrome |
| M9 | Quantity | Add 21 blue mugs | Refused, 20 is the most | 10 | Chrome |
| M10 | Cancel an order | Place an order, then ask the back office to cancel it | Order status is cancelled | 45 | Chrome |
| M11 | Wishlist | Save a lamp for later | Lamp is on the wishlist | 10 | Chrome |
| M12 | Screen reader | Order a mug with a screen reader | Every field is announced | 60 | Safari |
