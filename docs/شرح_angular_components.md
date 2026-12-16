# شرح Angular Components لمشروع DALEEL (مبسط للمناقشة)

هذا الشرح مبني على الكود الحالي للمشروع بعد التبسيط. الهدف: فهم طريقة العمل وليس حفظ الكود.

## 1) ما هو Component؟
الـ Component هو صفحة أو جزء من الصفحة في Angular.
كل Component غالباً له 3 ملفات:
- `*.component.ts`: المنطق والبيانات والدوال (TypeScript)
- `*.component.html`: الشكل والعرض (HTML)
- `*.component.css`: التنسيق (في المشروع هذا محفوظ ولم نغيّره)

مثال من المشروع: `HomeComponent` في
`src/app/components/home/home.component.ts`
يعرض التصنيفات والإعلانات والمتاجر والمنتجات.

## 2) ما وظيفة Constructor؟
الـ Constructor يعمل عندما يتم إنشاء الـ Component.
نستخدمه غالباً لحقن (Inject) الـ Services التي نحتاجها.

مثال من `HomeComponent`:
```ts
constructor(
  private categoryService: CategoryService,
  private adService: AdService,
  private businessService: BusinessService,
  private productService: ProductService,
  private router: Router,
) {}
```
- يستقبل: خدمات (Services) + Router.
- يفعل: يخزنها داخل الـ Component.
- لا يرجع قيمة، لكنه يجهز الأدوات التي سنستخدمها.

## 3) كيف نحقن Services داخل Component؟
نكتب الـ Service داخل constructor كـ `private`.
Angular يقوم بإنشاء/تمرير الـ Service تلقائياً (Dependency Injection).

مثال: `private categoryService: CategoryService`
بعدها نستخدمه داخل الدوال:
`this.categoryService.getMainCategories()`

## 4) ما وظيفة ngOnInit()؟
`ngOnInit()` تعمل عند فتح الصفحة/المكون (بعد الإنشاء).
نستخدمها عادة لاستدعاء دوال تحميل البيانات.

مثال من `HomeComponent`:
```ts
ngOnInit(): void {
  this.loadHomeData();
}
```
- تستقبل: لا شيء.
- تفعل: تستدعي تحميل البيانات.
- تستدعى تلقائياً من Angular.

## 5) كيف نستدعي Service؟
الـ Component لا يتصل بالـ API مباشرة داخل HTML. هو يستدعي Service.
الـ Service يرجع Observable، ثم نستخدم `subscribe()`.

مثال من `AdsListComponent`:
```ts
this._getAdsRequest().subscribe({ ... })
```
و `_getAdsRequest()` تختار أي دالة Service مناسبة (بحث/حسب قسم/كل الإعلانات).

## 6) ما وظيفة subscribe()؟
`subscribe()` تعني: نفّذ الطلب وانتظر النتيجة.
نمرر لها:
- `next`: عندما تأتي البيانات بنجاح.
- `error`: عندما يحدث خطأ.

مثال:
```ts
this.businessService.getBusinesses().subscribe({
  next: (response: Business[]) => {
    this.businesses = response ?? [];
  },
  error: (error: HttpErrorResponse) => {
    this.errorMessage = 'تعذر تحميل المتاجر حالياً.';
    this.businesses = [];
  },
});
```

## 7) كيف نستقبل البيانات ونخزنها؟
البيانات تأتي داخل `next` كمتغير (مثل `ads` أو `response`).
نخزنها في متغير بالمكون ليستخدمه HTML.

مثال من `HomeComponent`:
```ts
next: (ads: Ad[]) => {
  this.featuredAds = (ads || []).slice(0, 3);
},
```
- يستقبل: `ads` من Service.
- يفعل: يأخذ أول 3 إعلانات.
- يغيّر: `this.featuredAds`.

## 8) ما وظيفة Models؟
الـ Model يحدد شكل البيانات (الخصائص والأنواع) مثل ما يرجعه الـ Backend.

مثال `Category`:
```ts
export interface Category {
  categoryId: number;
  parentCategoryId: number | null;
  categoryName: string;
  isActive: boolean;
  createdAt: string;
}
```
الفائدة: نعرف أسماء الخصائص الصحيحة (`categoryId`, `categoryName`) ونستخدمها في TS/HTML بدون تخمين.

## 9) ما وظيفة Loading وError؟
- Loading: متغير Boolean يدل أن البيانات تُحمّل الآن (نستخدمه لإظهار "جارِ التحميل").
- Error: نص رسالة خطأ نعرضه للمستخدم.

مثال:
```ts
this.isLoading = true;
this.errorMessage = '';
```
وفي `finalize`:
```ts
finalize(() => {
  this.isLoading = false;
})
```

## 10) كيف تعمل دوال البحث؟
دالة البحث تأخذ النص من input (عادة عبر `ngModel`) ثم تستدعي Service البحث.

مثال من `SearchPageComponent`:
```ts
onSearch(): void {
  this.runSearch();
}
```
`runSearch()`:
- تقرأ `this.query.trim()`
- إذا فارغ: تمسح النتائج
- إذا فيه كلمة: تستدعي `searchAds` و `searchBusinesses`
- تخزن النتائج في `ads` و `businesses`

## 11) كيف تعمل دوال الإضافة والتعديل والحذف؟
### إضافة (Create)
مثال: `AdCreateComponent.onSubmit()`
- تتحقق من الفورم
- تبني `FormData` (لأن فيه صور)
- تستدعي `adService.createAd(formData)`
- عند النجاح تعرض رسالة وتعيد التوجيه

### تعديل (Update)
مثال: `MyAdsComponent.saveEdit()`
- تأخذ القيم من `editForm`
- تستدعي `adService.updateAd(id, data)`
- عند النجاح تعيد تحميل الإعلانات

### حذف (Delete)
مثال: `FavoritesComponent.remove(adId)`
- تستدعي `favoriteService.removeFavorite(adId)`
- عند النجاح تعيد تحميل القائمة

## 12) كيف نربط TypeScript مع HTML؟
- عرض متغير: `{{ category.categoryName }}`
- شرط: `@if (isLoading) { ... }`
- تكرار: `@for (ad of featuredAds; track ad.adId) { ... }`
- حدث: `(click)="onSearch()"`
- إدخال: `[(ngModel)]="searchText"`
- رابط: `[routerLink]="['/ads', ad.adId]"`
- صورة: `[src]="getAdImage(ad)"`

مثال: زر البحث في Home يستدعي `onHeroSearch()` من TS.

## 13) كيف تعمل دوال الصور والأسعار؟
### الصور
نستخدم دوال مساعدة من `shared/image-url.ts`:
- `getImageUrl(imageUrls, name)` لقائمة صور (إعلان/منتج)
- `resolveImageUrl(logo, name)` لصورة واحدة (متجر/بروفايل)

مثال من `HomeComponent`:
```ts
getAdImage(ad: Ad): string {
  return getImageUrl(ad.imageUrls, ad.title || 'إعلان');
}
```

### السعر
مثال من `HomeComponent`:
```ts
formatPrice(price: number | null): string {
  if (price === null) {
    return 'السعر عند التواصل';
  }
  return price + ' ر.ي';
}
```
- يستقبل السعر.
- إذا null يعرض نص بديل.
- غير ذلك يرجع السعر مع العملة.

## 14) كيف تعمل pipe() و finalize() عند استخدامها؟
`pipe()` يسمح بتمرير عمليات على Observable قبل `subscribe`.
`finalize()` تعمل عند انتهاء الطلب (نجاح أو خطأ).

مثال:
```ts
this.productService.getProducts()
  .pipe(
    finalize(() => {
      this.isLoading = false;
    }),
  )
  .subscribe({ ... });
```
الفائدة: نضمن إيقاف loading في كل الحالات بدون تكرار.

## أمثلة سريعة من المشروع (للشرح الشفهي)

### HomeComponent (تحميل + عرض)
- `loadMainCategories()`: يستدعي `categoryService.getMainCategories()` ثم يخزن النتيجة في `categories` بعد فلترة النشطة.
- `loadFeaturedAds()`: يستدعي `adService.getAds()` ثم يخزن أول 3.
- `onCategoryClick(category)`: يفتح/يغلق التصنيفات الفرعية ويحمّلها عند الحاجة.
- `getCategoryIcon(name)`: ترجع أيقونة حسب اسم القسم (منطق عرض بسيط داخل Component).

### LoginComponent (نموذج)
- `onSubmit(form)`: يتحقق من الفورم، يستدعي `authService.login()`، يخزن التوكن عبر Service (داخل service) ويعرض رسالة ثم ينقل للصفحة الرئيسية.

### MyAdsComponent (تعديل/حذف)
- `_loadMyAds()`: يجيب إعلانات المستخدم الحالي.
- `startEdit(ad)`: يملأ الفورم ببيانات الإعلان.
- `saveEdit()`: يرسل تحديث للإعلان.
- `deleteAd(ad)`: يحذف الإعلان بعد تأكيد.

### FavoritesComponent (مفضلة)
- `loadFavorites()`: يجلب مفضلة المستخدم.
- `remove(adId)`: يحذف من المفضلة ثم يعيد التحميل.

## ملاحظة مهمة للمناقشة
الـ Component مسؤول عن العرض والتفاعل (state + calls).
الـ Service مسؤول عن الاتصال بالـ API.
الـ Model مسؤول عن شكل البيانات.
هذا الفصل يجعل المشروع أبسط وأسهل في الفهم والصيانة.
