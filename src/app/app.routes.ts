import { Routes } from '@angular/router';
import { LoginComponent } from './components/auth/login/login.component';
import { RegisterComponent } from './components/auth/register/register.component';
import { HomeComponent } from './components/home/home.component';
import { CategoryDetailsComponent } from './components/categories/category-details/category-details.component';
import { AdsListComponent } from './components/ads/ads-list/ads-list.component';
import { AdCreateComponent } from './components/ads/ad-create/ad-create.component';
import { AdDetailsComponent } from './components/ads/ad-details/ad-details.component';
import { BusinessesListComponent } from './components/businesses/businesses-list/businesses-list.component';
import { BusinessDetailsComponent } from './components/businesses/business-details/business-details.component';
import { ItemsListComponent } from './components/items/items-list/items-list.component';
import { ItemDetailsComponent } from './components/items/item-details/item-details.component';
import { SearchPageComponent } from './components/search/search-page/search-page.component';
import { ServicesPageComponent } from './components/services/services-page/services-page.component';
import { ProfilePageComponent } from './components/profile/profile-page/profile-page.component';
import { MyAdsComponent } from './components/account/my-ads/my-ads.component';
import { MyBusinessesComponent } from './components/account/my-businesses/my-businesses.component';
import { FavoritesComponent } from './components/account/favorites/favorites.component';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', component: HomeComponent, title: 'الرئيسية | دليل' },
  { path: 'home', component: HomeComponent, title: 'الرئيسية | دليل' },
  { path: 'categories/:id', component: CategoryDetailsComponent, title: 'تفاصيل القسم | دليل' },
  { path: 'ads', component: AdsListComponent, title: 'الإعلانات | دليل' },
  {
    path: 'ads/create',
    component: AdCreateComponent,
    canActivate: [authGuard],
    title: 'إضافة إعلان | دليل',
  },
  { path: 'ads/:id', component: AdDetailsComponent, title: 'تفاصيل الإعلان | دليل' },
  { path: 'businesses', component: BusinessesListComponent, title: 'المتاجر | دليل' },
  { path: 'businesses/:id', component: BusinessDetailsComponent, title: 'تفاصيل المتجر | دليل' },
  { path: 'items', component: ItemsListComponent, title: 'المنتجات | دليل' },
  { path: 'items/:id', component: ItemDetailsComponent, title: 'تفاصيل المنتج | دليل' },
  { path: 'services', component: ServicesPageComponent, title: 'الخدمات | دليل' },
  { path: 'search', component: SearchPageComponent, title: 'البحث | دليل' },
  {
    path: 'profile',
    component: ProfilePageComponent,
    canActivate: [authGuard],
    title: 'الملف الشخصي | دليل',
  },
  {
    path: 'account/ads',
    component: MyAdsComponent,
    canActivate: [authGuard],
    title: 'إعلاناتي | دليل',
  },
  {
    path: 'account/businesses',
    component: MyBusinessesComponent,
    canActivate: [authGuard],
    title: 'متاجري | دليل',
  },
  {
    path: 'account/favorites',
    component: FavoritesComponent,
    canActivate: [authGuard],
    title: 'المفضلة | دليل',
  },
  { path: 'login', component: LoginComponent, title: 'تسجيل الدخول | دليل' },
  { path: 'register', component: RegisterComponent, title: 'إنشاء حساب | دليل' },
  { path: '**', redirectTo: '' },
];
