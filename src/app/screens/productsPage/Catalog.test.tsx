import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { Router, Route } from 'react-router-dom';
import { createMemoryHistory } from 'history';
import { Provider } from 'react-redux';
import { store } from '../../store';
import { GlobalContext } from '../../hooks/useGlobals';
import ProductsPage from './index';
import ProductService from '../../services/ProductService';
import { productsData } from '../../../lib/data/products';
import { Product, ProductPage } from '../../../lib/types/product';
function setup(path = '/products') {
  const history = createMemoryHistory({ initialEntries: [path] });
  render(<Provider store={store}><GlobalContext.Provider value={{ authState: 'guest', authMember: null, beginAuthChange: vi.fn(), refreshSession: vi.fn(), setAuthMember: vi.fn(), orderBuilder: new Date(), setOrderBuilder: vi.fn() }}><Router history={history}><Route path="/products"><ProductsPage onAdd={vi.fn()} /></Route></Router></GlobalContext.Provider></Provider>);
  return history;
}
it('uses real total pages, URL filters and back navigation rather than a speculative next page', async () => {
  const load = vi.spyOn(ProductService.prototype, 'getCatalog').mockResolvedValue({ items: [productsData[0]], total: 9, page: 1, limit: 8 });
  const history = setup('/products?productCategory=KITCHEN&search=Kettle&onSale=true');
  expect(await screen.findByText('9 products found')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Go to page 2' })).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Go to page 3' })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Laundry' }));
  await waitFor(() => expect(load).toHaveBeenLastCalledWith(expect.objectContaining({ page: 1, productCategory: 'LAUNDRY', search: 'Kettle', onSale: true })));
  expect(history.location.search).toContain('productCategory=LAUNDRY');
  act(() => history.goBack());
  await waitFor(() => expect(load).toHaveBeenLastCalledWith(expect.objectContaining({ productCategory: 'KITCHEN' })));
});
it('separates errors from empty results and offers retry', async () => {
  vi.spyOn(ProductService.prototype, 'getCatalog').mockRejectedValueOnce(new Error('offline')).mockResolvedValue({ items: [], total: 0, page: 1, limit: 8 });
  setup();
  expect(await screen.findByRole('alert')).toHaveTextContent('could not be loaded');
  expect(screen.queryByText('No products match these filters.')).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Retry catalog' }));
  expect(await screen.findByText('No products match these filters.')).toBeInTheDocument();
});
it('ignores old catalog replies and normalizes a page that exceeds the current total', async () => {
  let resolveOld!: (data: ProductPage) => void;
  vi.spyOn(ProductService.prototype, 'getCatalog').mockImplementationOnce(() => new Promise(resolve => { resolveOld = resolve; })).mockResolvedValue({ items: [], total: 0, page: 1, limit: 8 });
  const history = setup();
  fireEvent.click(screen.getByRole('button', { name: 'Laundry' }));
  await screen.findByText('No products match these filters.');
  await act(async () => resolveOld({ items: [productsData[0]], total: 99, page: 1, limit: 8 }));
  expect(screen.queryByText('99 products found')).not.toBeInTheDocument();
  vi.mocked(ProductService.prototype.getCatalog).mockResolvedValueOnce({ items: [], total: 9, page: 99, limit: 8 }).mockResolvedValue({ items: [productsData[0]], total: 9, page: 2, limit: 8 });
  act(() => history.push('/products?page=99'));
  await waitFor(() => expect(history.location.search).toContain('page=2'));
});
it('reloads detail on ID changes, hides the previous product and supports failure/retry', async () => {
  let next!: (value: Product) => void;
  const get = vi.spyOn(ProductService.prototype, 'getProduct').mockResolvedValueOnce(productsData[0]).mockImplementationOnce(() => new Promise(resolve => { next = resolve; })).mockRejectedValueOnce(new Error('missing')).mockResolvedValue(productsData[1]);
  const history = setup('/products/p01');
  expect(await screen.findByRole('heading', { name: productsData[0].productName })).toBeInTheDocument();
  act(() => history.push('/products/p02'));
  expect(screen.getByRole('status')).toHaveTextContent('Loading product');
  expect(screen.queryByRole('heading', { name: productsData[0].productName })).not.toBeInTheDocument();
  await act(async () => next(productsData[1]));
  expect(await screen.findByRole('heading', { name: productsData[1].productName })).toBeInTheDocument();
  act(() => history.push('/products/missing'));
  expect(await screen.findByRole('alert')).toHaveTextContent('no longer available');
  fireEvent.click(screen.getByRole('button', { name: 'Retry product' }));
  await screen.findByRole('heading', { name: productsData[1].productName });
  expect(get).toHaveBeenLastCalledWith('missing');
});
it('shows only supplied specifications in the price card and other products of the same room', async () => {
  const [current, , , other] = productsData;
  vi.spyOn(ProductService.prototype, 'getProduct').mockResolvedValue({ ...current, brand: 'Artel', widthCm: undefined });
  const load = vi.spyOn(ProductService.prototype, 'getCatalog').mockResolvedValue({ items: [current, other], total: 2, page: 1, limit: 5 });
  setup('/products/' + current._id);
  expect(await screen.findByText('Artel')).toBeInTheDocument();
  expect(screen.getByText('2 years')).toBeInTheDocument();
  expect(screen.queryByText('Width')).not.toBeInTheDocument();
  expect(screen.queryByText('Not provided')).not.toBeInTheDocument();
  expect(await screen.findByRole('heading', { name: 'More for this room' })).toBeInTheDocument();
  expect(load).toHaveBeenCalledWith(expect.objectContaining({ productCategory: current.productCategory }));
  expect(screen.getByRole('link', { name: new RegExp(other.productName) })).toHaveAttribute('href', '/products/' + other._id);
  expect(screen.queryByRole('link', { name: new RegExp(current.productName) })).not.toBeInTheDocument();
});
