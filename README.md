![StrandScope · elagrnh signal lab](docs/images/banner.svg)

# StrandScope

[راهنمای فارسی](#persian) · [Python engine](lab.py) · [Tests](test_lab.py)

Count dark regions in a simulated scalp field and inspect how segmentation changes the estimated density.

<p dir="rtl">لکه‌های تیرهٔ یک تصویر شبیه‌سازی‌شده از پوست سر را بشمار و اثر تنظیمات جداسازی را روی تراکم ببین.</p>

| English · sample run | فارسی · خروجی نمونه |
| --- | --- |
| [![StrandScope output in English](docs/images/en.png)](docs/images/en.png) | [![خروجی فارسی](docs/images/fa.png)](docs/images/fa.png) |

*These figures use the default simulation and the app’s chart code. Select an image for full size.*

## When does a dark spot count as a root?

The demo places 96 dark disks and scattered specks on an uneven background. Below the grayscale cutoff, an eight-neighbor flood fill connects touching pixels. A minimum area removes small components. Cyan rings mark centroids and approximate equivalent radii. The histogram groups accepted areas into ten-pixel bins.

Density equals the count multiplied by 100 and divided by crop area in mm². The default 100 mm² is an example. With unknown scale, use the object count only.

## Run locally

Use Python 3.10+ and a modern browser. No packages, accounts or network downloads are needed. From the project directory, run

```bash
python app.py
```

Open [http://127.0.0.1:8702/](http://127.0.0.1:8702/) and move a slider. Choose **فارسی** for the right-to-left interface. **Reset** restores the example. Press Ctrl+C in the terminal to stop. If the port is busy, run `python app.py 9000` and use the printed address.

## One experiment

Hold the cutoff at 96. A minimum size of 1 pixel yields **191** components. At 12 pixels, **96** remain. Two touching regions may merge, and a shadow can count as a root. Matching the synthetic count does not establish accuracy on scalp photos.

### Export and explore

Open a non-identifying PNG, JPEG or WebP up to 10 MB. The browser center-crops to 3∶2 and resamples to 300 × 200. Only grayscale values go to the local Python process. The app writes no image files. Reset restores the phantom. CSV contains centroid x, y and component area in pixels.

The Python calculations live in [lab.py](lab.py). The [local server](app.py) serves a [Canvas renderer](web/charts.js) and a [bilingual interface](web/ui.js). Run the tests from this directory.

```bash
python -m unittest -v
```

> Educational simulation with synthetic examples. No clinical validation or medical use.

<a id="persian"></a>

<h2 dir="rtl">چه زمانی یک لکهٔ تیره را ریشه به‌حساب می‌آوریم؟</h2>

<p dir="rtl">تصویر نمونه ۹۶ دیسک تیره و چندین ذرهٔ ریز روی زمینه‌ای با روشنایی متغیر دارد. ابتدا پیکسل‌های تیره‌تر از آستانه انتخاب می‌شوند. بعد الگوریتم با بررسی هشت همسایه، پیکسل‌های متصل را پیدا می‌کند و لکه‌های کوچک را کنار می‌گذارد. حلقه‌های فیروزه‌ای مرکز و اندازهٔ تقریبی لکه‌ها را نشان می‌دهند.</p>

<p dir="rtl">برای محاسبهٔ تراکم، تعداد لکه‌ها در ۱۰۰ ضرب و بر مساحت برش به میلی‌متر مربع تقسیم می‌شود. عدد ۱۰۰ برای مساحت، صرفاً نمونه است. اگر مقیاس واقعی تصویر مشخص نیست، فقط تعداد لکه‌ها را گزارش کن.</p>

<h3 dir="rtl">اجرای برنامه</h3>

<p dir="rtl">با پایتون ۳٫۱۰ یا جدیدتر و یک مرورگر به‌روز، برنامه را بدون نصب کتابخانهٔ جانبی اجرا کن. ترمینال را در پوشهٔ پروژه باز کن و دستور زیر را بزن.</p>

```bash
python app.py
```

<p dir="rtl">در مرورگر <a href="http://127.0.0.1:8702/">صفحهٔ محلی پروژه</a> را باز کن و روی «فارسی» بزن. با تغییر هر تنظیم، نتیجه دوباره محاسبه می‌شود. برای برگشت به مثال اولیه روی «بازنشانی» بزن. برای توقف برنامه در ترمینال از Ctrl+C استفاده کن.</p>

<h3 dir="rtl">یک آزمایش کوتاه</h3>

<p dir="rtl">آستانه را روی ۹۶ نگه دار. با حداقل مساحت یک پیکسل <b>۱۹۱</b> ناحیه پیدا می‌شود. با حداقل ۱۲ پیکسل **۹۶** ناحیه باقی می‌ماند. دو لکهٔ چسبیده ممکن است یکی شمرده شوند و سایه‌ها هم ممکن است به‌جای ریشه شمرده شوند. نتیجهٔ تصویر مصنوعی معیاری برای دقت روی عکس واقعی نیست.</p>

<h3 dir="rtl">خروجی و ادامهٔ کار</h3>

<p dir="rtl">یک تصویر بدون مشخصات هویتی با فرمت PNG، JPEG یا WebP تا ۱۰ مگابایت انتخاب کن. مرورگر مرکز تصویر را با نسبت ۳ به ۲ برش می‌دهد و به ۳۰۰ در ۲۰۰ پیکسل تبدیل می‌کند. فقط مقادیر خاکستری به برنامهٔ پایتون محلی می‌رسند و برنامه تصویری ذخیره نمی‌کند. با بازنشانی به نمونه برگرد. خروجی CSV شامل مختصات مرکز و مساحت هر لکه است.</p>

<p dir="rtl">برای اجرای آزمون‌ها از دستور زیر استفاده کن. این پروژه یک شبیه‌سازی آموزشی با داده‌های نمونه است و برای استفادهٔ پزشکی اعتبارسنجی نشده است.</p>

```bash
python -m unittest -v
```

---

[elagrnh](https://github.com/elagrnh) · Signal lab 02 · [Vazir font credits and license](web/fonts/LICENSE.txt)
