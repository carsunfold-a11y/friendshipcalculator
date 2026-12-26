# FriendshipCalculator.in ko GitHub Pages par kaise lagayein

## Pehli baar upload

1. Pehle apne existing repo ki ek backup copy rakh lo. Agar live site par koi naya verification tag ya extra script add ki hai, toh use bhi check kar lo.
2. GitHub mein **Settings → Pages → Build and deployment** dekho. Standard branch deployment ke liye **Deploy from a branch** select hota hai. Jo branch aur folder abhi publish ho raha hai, usi mein kaam karo. Agar custom GitHub Actions use karte ho toh workflow mein Jekyll build step hona chahiye.
3. ZIP extract karo. Andar ki files aur folders ko ek saath GitHub ke **Add file → Upload files** area mein drag karo. Folder structure same rakho. Publishing folder mein `index.html`, `_config.yml`, `_layouts`, `_includes`, `_data` aur `assets` saath dikhne chahiye. Agar publishing folder `/docs` hai, inhe uske andar rakho.
4. Purane same-name HTML pages, sitemap aur robots file ko naye version se replace karo. Existing `CNAME`, `ads.txt`, verification files aur unrelated files apni jagah rehne do. Branch deployment mein agar publishing folder mein `.nojekyll` hai, use hata do. Yeh file Jekyll build band karti hai.
5. Changes commit karo. **Actions** tab mein Pages build successful hone par website kholo. Homepage se About Us, Contact Us aur Privacy Policy par jaakar menu aur footer check karo. Phir [sitemap](https://friendshipcalculator.in/sitemap.xml) kholo.

Source HTML par double-click karne se Jekyll ke tags dikh sakte hain. Final pages build hone ke baad milte hain. Agar local machine par Jekyll installed hai, site ke folder mein `jekyll serve` chala kar preview dekh sakte ho.

## Ek baar edit karo

| Kya badalna hai | File |
| --- | --- |
| Logo aur Share button | `_includes/header.html` |
| Footer ka text aur structure | `_includes/footer.html` |
| Menu ka label, order ya link | `_data/navigation.yml` |
| Public contact email | `_config.yml` mein `contact_email` |
| Header aur footer ke colours, font ya spacing | `assets/css/site.css` |
| Sab pages ka common structure | `_layouts/default.html` |
| Har page ke head mein aane wala code | `_includes/head.html` |
| Calculator aur paper game | `assets/js/calculator.js` |
| Invitation aur mobile menu | `assets/js/site.js` |

Menu file mein `main` wale links desktop aur mobile header mein dikhte hain. `footer` wale links footer aur mobile menu dono mein dikhte hain. Link ka path slash se shuru karo. YAML mein indentation ke liye spaces use karo.

## Naya page banana

1. `_guide/page-template.html` ka content copy karo. Publishing folder mein ek nayi file banao, jaise `friendship-day-ideas.html`. Usmein template paste karo. `_guide` ke andar rakhi files public site par publish nahi hoti hain.
2. Upar wali pehli line `---` aur `layout: default` rehne do. Apna title, description, label aur article likho. Header, footer aur main tags layout khud lagata hai.
3. Agar top menu mein link chahiye, toh `_data/navigation.yml` mein `main` list ke andar baaki items jaisi indentation ke saath yeh lines add karo.

```yaml
  - label: Friendship Day
    url: "/friendship-day-ideas.html"
```

4. Commit karne par naya default-layout page sitemap mein bhi aa jayega. Kisi page ko sitemap se bahar rakhna ho toh uske front matter mein `sitemap: false` likho. Isse sirf sitemap listing badalti hai.
5. Ads ya analytics enable karte waqt Privacy Policy ka cookies section aur updated date actual setup ke hisaab se badalna.

## Guides

Naye guide ke front matter mein `guide: true`, `topic: "Notebook games"` aur `updated: "YYYY-MM-DD"` (actual date) add karo. Title, label aur description usi article ke liye likho. Guide automatically /guides/ mein dikhegi. Topic group ke liye `series: names`, `series: chat` ya `series: dates` daalo. Agar series missing hai to guide Quizzes & conversation mein dikhegi. Optional `cover` values paper, chat, duo, math aur flames hain. Homepage par select karne ke liye `on_home: true` use karo. Homepage latest updated chaar picks dikhata hai.

## Official guides

- [GitHub Pages publishing settings](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [GitHub Pages and Jekyll builds](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site#static-site-generators)
- [Jekyll layouts](https://jekyllrb.com/docs/layouts/)
- [Jekyll includes](https://jekyllrb.com/docs/includes/)
