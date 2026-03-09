import React from "react";
import {
  Wallet,
  PackageCheck,
  TrendingUp,
  AlertTriangle,
  BarChart4,
  UserPlus,
} from "lucide-react";
import { useSelector } from "react-redux";

const MiniSummary = () => {
  const {
    orderStatusCounts,
    topSellingProducts,
    lowStockProducts,
    revenueGrowth,
    newUsersThisMonth,
    currentMonthSales,
  } = useSelector((state) => state.admin);
  //  22: 29
  let totalOrders = 0;
  totalOrders = Object.values(orderStatusCounts).reduce(
    (acc, count) => acc + count,
    0,
  );

  const sumary = [
    {
      text: "Total sales this month",
      subText: `This month's sales: PKR ${currentMonthSales * 283}`,
      icon: <Wallet className="text-green-600" />,
    },
    {
      text: "Total orders places",
      subText: `Total orders placed: ${totalOrders}`,
      icon: <PackageCheck className="text-blue-600" />,
    },
    {
      text: "Top selling product",
      subText: `Best seller: ${topSellingProducts[0]?.name} (${topSellingProducts[0]?.total_sold} sold)`,
      icon: <TrendingUp className="text-emerald-600" />,
    },
    {
      text: "Low Stock Alerts",
      subText: `${lowStockProducts} products running low on stock`,
      icon: <AlertTriangle className="text-red-600" />,
    },
    {
      text: "Revenue Growth Rate",
      subText: `Revenue ${revenueGrowth.includes("+") ? "up" : "down"} by ${revenueGrowth} campares to last month`,
      icon: <BarChart4 className="text-purple-600" />,
    },
    {
      text: "New customers this month",
      subText: `New customers joined ${newUsersThisMonth}`,
      icon: <UserPlus className="text-yellow-600" />,
    },
  ];
  return (
    <>
      <div className="bg-white rounded-xl p-6 shadow-md">
        <h2 className="text-lg font-semibold mb-2"> Summary </h2>
        <p className="text-sm text-gray-500 mb-4">
          Summary of key matris for the current month
        </p>
        <div className="space-y-4">
          {sumary.map((item, index) => {
            return (
              <div key={index} className="flex items-center space-x-3">
                {item.icon}
                <div>
                  <p className="text-sm">{item.text}</p>
                  <p className="text-sm text-gray-500">{item.subText}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
};

export default MiniSummary;
