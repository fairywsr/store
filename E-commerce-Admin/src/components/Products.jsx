import React, { useState, useEffect, useMemo } from "react";
import { LoaderCircle, Plus } from "lucide-react";
import CreateProductModal from "../modals/CreateProductModal";
import { useDispatch, useSelector } from "react-redux";
import Header from "./Header";
import UpdateProductModal from "../modals/UpdateProductModal";
import ViewProductModal from "../modals/ViewProductModal";
import {
  toggleCreateProductModal,
  toggleUpdateProductModal,
  toggleViewProductModal,
} from "../store/slices/extraSlice";
import { deleteProduct, fetchAllProducts } from "../store/slices/productsSlice";

const Products = () => {
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [page, setPage] = useState(1);

  const dispatch = useDispatch();

  const {
    isViewProductModalOpened,
    isCreateProductModalOpened,
    isUpdateProductModalOpened,
  } = useSelector((state) => state.extra);

  const { loading, products, totalProducts, fetchingProducts } = useSelector(
    (state) => state.product,
  );

  // Fetch products
  useEffect(() => {
    dispatch(fetchAllProducts(page));
  }, [dispatch, page]);

  // Calculate max page safely
  const maxPage = useMemo(() => {
    return Math.max(1, Math.ceil(totalProducts / 10));
  }, [totalProducts]);

  // Ensure page never exceeds max
  useEffect(() => {
    if (page > maxPage) {
      setPage(maxPage);
    }
  }, [page, maxPage]);

  return (
    <>
      <main className="p-[10px] md:pl-[17rem] w-full">
        <div className="flex-1 md:p-6">
          <Header />

          <h1 className="text-2xl font-bold">All Products</h1>
          <p className="text-sm text-gray-600 mb-6">
            Manage your all products.
          </p>

          <div className="p-4 sm:p-8 bg-gray-50 min-h-screen">
            <div
              className={`overflow-x-auto rounded-lg ${fetchingProducts
                  ? "p-10 shadow-none"
                  : products?.length > 0
                    ? "shadow-lg"
                    : ""
                }`}
            >
              {fetchingProducts ? (
                <div className="w-16 h-16 mx-auto border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
              ) : products?.length > 0 ? (
                <table className="min-w-full bg-white border border-gray-200">
                  <thead className="bg-blue-100 text-gray-700">
                    <tr>
                      <th className="py-3 px-4 text-left">Image</th>
                      <th className="py-3 px-4 text-left">Title</th>
                      <th className="py-3 px-4 text-left">Category</th>
                      <th className="py-3 px-4 text-left">Price</th>
                      <th className="py-3 px-4 text-left">Stock</th>
                      <th className="py-3 px-4 text-left">Ratings</th>
                      <th className="py-3 px-4 text-left">Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {products.map((product) => (
                      <tr
                        key={product.id}
                        className="border-t hover:bg-gray-50"
                        onClick={() => {
                          setSelectedProduct(product);
                          dispatch(toggleViewProductModal());
                        }}
                      >
                        <td className="py-3 px-4">
                          <img
                            src={product?.images?.[0]?.url}
                            alt={product.name}
                            className="w-10 h-10 rounded-md object-cover"
                          />
                        </td>
                        <td className="px-3 py-4">{product.name}</td>
                        <td className="px-3 py-4">{product.category}</td>
                        <td className="px-3 py-4">{product.price}</td>
                        <td className="px-3 py-4">{product.stock}</td>
                        <td className="px-3 py-4 text-yellow-500">
                          {product.ratings}
                        </td>

                        <td
                          className="px-4 py-3 flex gap-2"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {/* Update */}
                          <button
                            className="text-white rounded-md px-3 py-2 font-semibold bg-blue-600 hover:bg-blue-700"
                            onClick={() => {
                              setSelectedProduct(product);
                              dispatch(toggleUpdateProductModal());
                            }}
                          >
                            Update
                          </button>

                          {/* Delete */}
                          <button
                            className="text-white rounded-md px-3 py-2 font-semibold bg-red-600 hover:bg-red-700 flex gap-1 items-center"
                            onClick={() =>
                              dispatch(deleteProduct(product.id, page))
                            }
                          >
                            {loading && selectedProduct?.id === product.id ? (
                              <>
                                <LoaderCircle className="w-5 h-5 animate-spin" />
                                Deleting...
                              </>
                            ) : (
                              "Delete"
                            )}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <h3 className="text-2xl p-6 font-bold text-center">
                  No products found.
                </h3>
              )}
            </div>

            {/* Pagination */}
            {!fetchingProducts && products?.length > 0 && (
              <div className="flex justify-center mt-6 gap-4">
                <button
                  onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                  disabled={page === 1}
                  className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded disabled:opacity-50"
                >
                  Previous
                </button>

                <span className="px-4 py-2 text-gray-700">
                  Page {page} of {maxPage}
                </span>

                <button
                  onClick={() => setPage((prev) => Math.min(prev + 1, maxPage))}
                  disabled={page === maxPage}
                  className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Floating Create Button */}
        <button
          onClick={() => dispatch(toggleCreateProductModal())}
          className="fixed bottom-6 right-6 bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-full shadow-2xl z-50 transition-all duration-300"
          title="Create New Product"
        >
          <Plus size={20} />
        </button>
      </main>

      {isCreateProductModalOpened && <CreateProductModal />}
      {isUpdateProductModalOpened && (
        <UpdateProductModal selectedProduct={selectedProduct} />
      )}
      {isViewProductModalOpened && (
        <ViewProductModal selectedProduct={selectedProduct} />
      )}
    </>
  );
};

export default Products;
