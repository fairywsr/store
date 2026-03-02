import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Header from "./Header";
import {
  deleteOrder,
  fetchAllOrders,
  updateOrderStatus,
} from "../store/slices/orderSlice";

const Orders = () => {
  const statusArray = [
    "All",
    "Processing",
    "Shipped",
    "Delivered",
    "Cancelled",
  ];
  const dispatch = useDispatch();

  const { loading, orders } = useSelector((state) => state.order);

  const [selectedStatus, setSelectedStatus] = useState({});
  const [filteredByStatus, setFilteredByStatus] = useState("All");
  const [previewImage, setPreviewImage] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState({ open: false, id: null });

  useEffect(() => {
    dispatch(fetchAllOrders());
  }, [dispatch]);

  const handleStatusChange = (orderId, newStatus) => {
    setSelectedStatus(newStatus);
    dispatch(updateOrderStatus({ orderId, status: newStatus }));
  };

  const filteredOrders =
    filteredByStatus === "All"
      ? orders
      : orders?.filter((order) => order.order_status === filteredByStatus);

  const confirmDelete = () => {
    dispatch(deleteOrder(deleteConfirm.id));
    setDeleteConfirm({ open: false, id: null });
  };

  if (loading) return <p className="p-10">Loading Orders...</p>;
  return (
    <>
      <main className="p-[10px] pl-[10px] md:pl-[17rem] w-full">
        {/* Header */}
        <div className="flex-1 md:p-6">
          <Header />
          <h1 className="text-2xl font-bold">All Orders</h1>
          <p className="text-sm text-gray-600 mb-6">Manage your orders</p>
        </div>

        {/* Content */}
        {loading ? (
          <div className="w-40 h-40 mx-auto border-2 border-white border-t-transparent rounded-full animate-spin" />
        ) : (
          <>
            {filteredOrders.length === 0 ? (
              <p className="p-6 text-2xl font-bold">No orders found.</p>
            ) : (
              <>
                <div className="flex justify-between items-center p-6">
                  <select
                    className="p-2 border rounded shadow-md"
                    onChange={(e) => setFilteredByStatus(e.target.value)}
                  >
                    {statusArray.map((status) => (
                      <option key={status}>{status}</option>
                    ))}
                  </select>
                </div>

                {filteredOrders?.map((order) => {
                  return (
                    <div
                      key={`${order.id}`}
                      className="bg-white shadow-lg rounded-lg p-6 mb-6 transition-all"
                    >
                      <div className="flex justify-between items-start flex-wrap gap-4">
                        <div>
                          <p>
                            <strong>Order ID: </strong> {order.id}
                          </p>
                          <p>
                            <strong>Status: </strong> {order.order_status}
                          </p>
                          <p>
                            <strong>Placed At: </strong>{" "}
                            {new Date(order.created_at).toLocaleString()}
                          </p>
                          <p>
                            <strong>Total Amount: </strong>
                            $: {order.total_price}
                          </p>
                        </div>

                        <div>
                          <select
                            value={
                              selectedStatus[order.id] || order.order_status
                            }
                            onChange={(e) =>
                              handleStatusChange(order.id, e.target.value)
                            }
                            className="border p-2 rounded mb-2"
                          >
                            {statusArray.map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>

                          <button
                            onClick={() =>
                              setDeleteConfirm({ open: true, id: order.id })
                            }
                            className="ml-3 bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded"
                          >
                            Delete Order
                          </button>
                        </div>
                      </div>

                      <div className="mt-4">
                        {/* shipping info */}
                        <h4 className="font-semibold text-lg mb-1">
                          Shipping Info
                        </h4>
                        <p>
                          <strong>Address:</strong>{" "}
                          {order.shipping_info?.address}
                        </p>
                        <p>
                          <strong>Phone:</strong> {order.shipping_info?.phone}
                        </p>
                        <p>
                          <strong>Name:</strong>{" "}
                          {order.shipping_info?.full_name},{" "}
                          {order.shipping_info?.city},{" "}
                          {order.shipping_info?.state},{" "}
                          {order.shipping_info?.pincode}
                        </p>
                      </div>

                      <div className="ml-4">
                        {/* ordered items */}
                        <h4 className="font-semibold text-lg mb-2">
                          Ordered Items
                        </h4>
                        {Array.isArray(order.ordered_items) &&
                          order.ordered_items.map((item) => {
                            return (
                              <div
                                key={item.order_id}
                                className="flex items-center gap-4 mb-2 border-b pb-2"
                              >
                                {item.image && (
                                  <img
                                    src={item.image}
                                    alt={item.title}
                                    className="w-16 h-16 object-cover cursor-pointer"
                                    onClick={() => setPreviewImage(item.image)}
                                  />
                                )}

                                <div>
                                  <p className="font-semibold">{item.title}</p>
                                  <p>
                                    {" "}
                                    <strong> Qty: </strong> {item.quantity} |
                                    <strong>Price: </strong> ${item.price}|
                                    <strong>Total Price:</strong>$
                                    {item.quantity * item.price}
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                      </div>
                    </div>
                  );
                })}
              </>
            )}

            {/* Image preview */}
            {previewImage && (
              <div
                className="fixes inset-0 bg-black bg-opacity-60 flex items-center z-50"
                onClick={() => setPreviewImage(null)}
              >
                <img
                  src={previewImage}
                  alt="Preview"
                  className="max-w-[90%] max-h-[90%] rounded shadow-xl"
                />
              </div>
            )}

            {deleteConfirm.open && (
              <div className="fixed inset-0 bg-black/20 bg-opicity-40 flex justify-center items-center z-50">
                <div className="bg-white p-6 rounded shadow-lg text-center max-w-sm w-full">
                  <h3 className="text-lg font-semibold mb-4">
                    Are you sure, you want to delete this order?
                  </h3>
                  <div className="flex justify-self-center gap-4">
                    <button
                      onClick={confirmDelete}
                      className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                    >
                      Yes, Delete
                    </button>
                    <button
                      onClick={() =>
                        setDeleteConfirm({ open: false, id: null })
                      }
                      className="bg-gray-300 px-4 py-2 rounded hover:bg-gray-400"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </>
  );
};

export default Orders;
