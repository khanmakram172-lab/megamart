
import { NextResponse } from "next/server";
import db from "@/lib/db";

// GET: Fetch all orders
export async function GET() {
  try {
    const [orders] = await db.query(
      "SELECT * FROM orders ORDER BY id DESC"
    );

    const [orderItems] = await db.query(
      "SELECT * FROM order_items ORDER BY id DESC"
    );

    const allOrders = orders as Array<{
      id: number;
      customer_name: string;
      email: string | null;
      phone: string | null;
      address: string | null;
      total_amount: number | string;
      payment_method: string;
      status: string;
      created_at: string | Date;
    }>;

    const allItems = orderItems as Array<{
      id: number;
      order_id: number;
      product_id: number | null;
      product_name: string;
      quantity: number;
      price: number | string;
    }>;

    const formattedOrders = allOrders.map((order) => ({
      orderNumber: `ORD-${order.id}`,
      customer: {
        name: order.customer_name,
        email: order.email || "",
        phone: order.phone || "",
        address: order.address || "",
      },
      items: allItems
        .filter((item) => item.order_id === order.id)
        .map((item) => ({
          name: item.product_name,
          price: Number(item.price),
          quantity: Number(item.quantity),
          image: "",
        })),
      total: Number(order.total_amount),
      paymentMethod: order.payment_method,
      orderDate: order.created_at,
      status: order.status,
    }));

    return NextResponse.json({
      success: true,
      orders: formattedOrders,
    });
  } catch (error) {
    console.error("Fetch Orders Error:", error);

    return NextResponse.json(
      { success: false, message: "Orders fetch nahi ho sake." },
      { status: 500 }
    );
  }
}

// POST: Save a new order in MySQL
export async function POST(request: Request) {
  let connection: Awaited<ReturnType<typeof db.getConnection>> | undefined;

  try {
    const body = await request.json();
    const { customer, items, couponCode } = body;

    if (
      !customer ||
      !customer.name?.trim() ||
      !customer.email?.trim() ||
      !customer.phone?.trim() ||
      !customer.address?.trim() ||
      !customer.city?.trim() ||
      !customer.postalCode?.trim()
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Customer ki tamam details zaroori hain.",
        },
        { status: 400 }
      );
    }

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { success: false, message: "Cart empty hai." },
        { status: 400 }
      );
    }

    if (
      couponCode &&
      !["SAVE10", "SAVE20"].includes(couponCode)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid coupon code." },
        { status: 400 }
      );
    }

    connection = await db.getConnection();
    await connection.beginTransaction();

    let subtotal = 0;

    const verifiedItems: Array<{
      id: number;
      name: string;
      price: number;
      quantity: number;
    }> = [];

    for (const item of items) {
      const productId = Number(item.id);
      const quantity = Number(item.quantity ?? 1);

      if (
        !Number.isSafeInteger(productId) ||
        productId <= 0 ||
        !Number.isSafeInteger(quantity) ||
        quantity <= 0
      ) {
        throw new Error("Cart mein invalid product ya quantity hai.");
      }

      const [rows] = await connection.execute(
        "SELECT id, name, price, stock FROM products WHERE id = ? FOR UPDATE",
        [productId]
      );

      const products = rows as Array<{
        id: number;
        name: string;
        price: number | string;
        stock: number;
      }>;

      const product = products[0];

      if (!product) {
        throw new Error(`Product ID ${productId} nahi mila.`);
      }

      if (Number(product.stock) < quantity) {
        throw new Error(
          `${product.name} ka required stock available nahi hai.`
        );
      }

      const price = Number(product.price);

      if (!Number.isFinite(price) || price < 0) {
        throw new Error("Product ki price invalid hai.");
      }

      subtotal += price * quantity;

      verifiedItems.push({
        id: product.id,
        name: product.name,
        price,
        quantity,
      });
    }

    const discountPercent =
      couponCode === "SAVE10"
        ? 10
        : couponCode === "SAVE20"
          ? 20
          : 0;

    const discount = (subtotal * discountPercent) / 100;
    const total = Number((subtotal - discount).toFixed(2));

    const fullAddress = [
      customer.address.trim(),
      customer.city.trim(),
      `Postal Code: ${customer.postalCode.trim()}`,
    ].join(", ");

    const [orderResult] = await connection.execute(
      `INSERT INTO orders
       (customer_name, email, phone, address, total_amount, payment_method, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        customer.name.trim(),
        customer.email.trim(),
        customer.phone.trim(),
        fullAddress,
        total,
        "Cash on Delivery",
        "Pending",
      ]
    );

    const orderId = (orderResult as { insertId: number }).insertId;

    if (!orderId) {
      throw new Error("Order number generate nahi ho saka.");
    }

    for (const item of verifiedItems) {
      await connection.execute(
        `INSERT INTO order_items
         (order_id, product_id, product_name, quantity, price)
         VALUES (?, ?, ?, ?, ?)`,
        [
          orderId,
          item.id,
          item.name,
          item.quantity,
          item.price,
        ]
      );

      await connection.execute(
        "UPDATE products SET stock = stock - ? WHERE id = ?",
        [item.quantity, item.id]
      );
    }

    await connection.commit();

    const orderNumber = `ORD-${orderId}`;

    return NextResponse.json(
      {
        success: true,
        message: "Order successfully placed!",
        orderNumber,
        order: {
          orderNumber,
          total,
          subtotal,
          discount,
          couponCode: couponCode || "",
          status: "Pending",
        },
      },
      { status: 201 }
    );
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }

    console.error("Place Order Error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Order place nahi ho saka.",
      },
      { status: 400 }
    );
  } finally {
    connection?.release();
  }
}

// PATCH: Update order status
export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { orderNumber, status } = body;

    const allowedStatuses = [
      "Pending",
      "Processing",
      "Shipped",
      "Delivered",
      "Cancelled",
    ];

    if (
      typeof orderNumber !== "string" ||
      !/^ORD-\d+$/.test(orderNumber) ||
      !allowedStatuses.includes(status)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid order number or status." },
        { status: 400 }
      );
    }

    const orderId = Number(orderNumber.replace("ORD-", ""));

    const [result] = await db.execute(
      "UPDATE orders SET status = ? WHERE id = ?",
      [status, orderId]
    );

    const affectedRows = (
      result as { affectedRows: number }
    ).affectedRows;

    if (affectedRows === 0) {
      return NextResponse.json(
        { success: false, message: "Order nahi mila." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Order status successfully updated!",
    });
  } catch (error) {
    console.error("Update Order Error:", error);

    return NextResponse.json(
      { success: false, message: "Order status update nahi ho saka." },
      { status: 500 }
    );
  }
}
