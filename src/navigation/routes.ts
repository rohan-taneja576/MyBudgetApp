import { router, type Href } from 'expo-router';

export function readParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export function openExpenseForm(params?: { id?: string; categoryId?: string; date?: string }) {
  router.push({ pathname: '/expense-form', params } as Href);
}

export function openCategories() {
  router.push('/categories' as Href);
}

export function openCategoryDetail(id: string) {
  router.push({ pathname: '/category-detail', params: { id } } as Href);
}

export function openCategoryForm(id?: string) {
  router.push({ pathname: '/category-form', params: id ? { id } : undefined } as Href);
}

export function openRecurring() {
  router.push('/recurring' as Href);
}

export function openRecurringForm(id?: string) {
  router.push({ pathname: '/recurring-form', params: id ? { id } : undefined } as Href);
}

export function openMonthBudget(month: string) {
  router.push({ pathname: '/month-budget', params: { month } } as Href);
}

export function openAuth() {
  router.push('/auth' as Href);
}

export function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace('/' as Href);
}
