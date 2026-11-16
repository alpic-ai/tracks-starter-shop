import {
  Form,
  Link,
  redirect,
  useActionData,
  useLoaderData,
  type ActionFunctionArgs,
  type LoaderFunctionArgs,
} from 'react-router'
import { api, formErrors } from '../../api.ts'
import FieldError from '../../components/FieldError.tsx'
import FormMessage from '../../components/FormMessage.tsx'
import { centsFrom } from '../../format.ts'
import type { AdminProduct, Category } from '../../types.ts'

export async function loader({ params }: LoaderFunctionArgs) {
  const [categories, product] = await Promise.all([
    api<Category[]>('/categories'),
    params.id ? api<AdminProduct>(`/admin/products/${params.id}`) : null,
  ])
  return { categories, product }
}

export async function action({ request, params }: ActionFunctionArgs) {
  const form = await request.formData()
  const body = {
    name: form.get('name'),
    slug: form.get('slug'),
    category: form.get('category'),
    emoji: form.get('emoji'),
    price: centsFrom(form.get('price')),
    stock: Number(form.get('stock')),
    description: form.get('description'),
    active: form.get('active') === 'on',
  }
  try {
    await api<AdminProduct>(params.id ? `/admin/products/${params.id}` : '/admin/products', {
      method: params.id ? 'PUT' : 'POST',
      body,
    })
    return redirect('/admin/products')
  } catch (error) {
    return formErrors(error)
  }
}

export default function ProductFormPage() {
  const { categories, product } = useLoaderData<typeof loader>()
  const errors = useActionData<typeof action>()

  return (
    <>
      <h1>{product ? `Edit ${product.name}` : 'New product'}</h1>
      <Form method="post" className="stacked-form narrow">
        <FormMessage errors={errors} />
        <div className="field">
          <label htmlFor="name">Name</label>
          <input id="name" name="name" defaultValue={product?.name} required />
          <FieldError errors={errors} name="name" />
        </div>
        <div className="field">
          <label htmlFor="slug">Slug</label>
          <input id="slug" name="slug" defaultValue={product?.slug} pattern="[a-z0-9]+(-[a-z0-9]+)*" required />
          <FieldError errors={errors} name="slug" />
        </div>
        <div className="field-row">
          <div className="field">
            <label htmlFor="category">Category</label>
            <select id="category" name="category" defaultValue={product?.category.slug}>
              {categories.map((category) => (
                <option key={category.slug} value={category.slug}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="emoji">Emoji</label>
            <input id="emoji" name="emoji" defaultValue={product?.emoji} required />
            <FieldError errors={errors} name="emoji" />
          </div>
        </div>
        <div className="field-row">
          <div className="field">
            <label htmlFor="price">Price (€)</label>
            <input
              id="price"
              name="price"
              type="number"
              min="0"
              step="0.01"
              defaultValue={product ? (product.price / 100).toFixed(2) : undefined}
              required
            />
            <FieldError errors={errors} name="price" />
          </div>
          <div className="field">
            <label htmlFor="stock">Stock</label>
            <input id="stock" name="stock" type="number" min="0" defaultValue={product?.stock ?? 0} required />
            <FieldError errors={errors} name="stock" />
          </div>
        </div>
        <div className="field">
          <label htmlFor="description">Description</label>
          <textarea id="description" name="description" rows={4} defaultValue={product?.description} required />
          <FieldError errors={errors} name="description" />
        </div>
        <label className="checkbox">
          <input type="checkbox" name="active" defaultChecked={product?.active ?? true} /> Shown in the storefront
        </label>
        <div className="form-actions">
          <button type="submit" className="primary">
            {product ? 'Save' : 'Create product'}
          </button>
          <Link to="/admin/products">Cancel</Link>
        </div>
      </Form>
    </>
  )
}
