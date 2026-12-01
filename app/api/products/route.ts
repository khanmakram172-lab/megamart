
import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";

// GET: Fetch all products
export async function GET() {
  try {
    const [rows] = await db.execute(
      `SELECT id, name, description, price, image, category, stock, created_at
       FROM products
       ORDER BY id DESC`
    );

    return NextResponse.json({
      success: true,
      products: rows,
    });
  } catch (error) {
    console.error("GET Products Error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch products" },
      { status: 500 }
    );
  }
}

// POST: Add a new product
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const {
      name,
      description = "",
      price,
      image = "",
      category = "",
      stock = 0,
    } = body;

    if (!name || price === undefined || price === null || Number(price) < 0) {
      return NextResponse.json(
        { success: false, message: "Product name and valid price are required" },
        { status: 400 }
      );
    }

    const [result]: any = await db.execute(
      `INSERT INTO products
       (name, description, price, image, category, stock)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        name,
        description,
        Number(price),
        image,
        category,
        Number(stock) || 0,
      ]
    );

    return NextResponse.json(
      {
        success: true,
        message: "Product added successfully!",
        product: {
          id: result.insertId,
          name,
          description,
          price: Number(price),
          image,
          category,
          stock: Number(stock) || 0,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST Product Error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to add product" },
      { status: 500 }
    );
  }
}

// PUT: Update an existing product
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();

    const {
      id,
      name,
      description = "",
      price,
      image = "",
      category = "",
      stock = 0,
    } = body;

    if (!id || !name || price === undefined || Number(price) < 0) {
      return NextResponse.json(
        { success: false, message: "Product ID, name and valid price are required" },
        { status: 400 }
      );
    }

    const [result]: any = await db.execute(
      `UPDATE products
       SET name = ?, description = ?, price = ?, image = ?,
           category = ?, stock = ?
       WHERE id = ?`,
      [
        name,
        description,
        Number(price),
        image,
        category,
        Number(stock) || 0,
        Number(id),
      ]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { success: false, message: "Product not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Product updated successfully!",
    });
  } catch (error) {
    console.error("PUT Product Error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to update product" },
      { status: 500 }
    );
  }
}

// DELETE: Remove a product
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id || !Number.isInteger(Number(id))) {
      return NextResponse.json(
        { success: false, message: "Valid product ID is required" },
        { status: 400 }
      );
    }

    const [result]: any = await db.execute(
      "DELETE FROM products WHERE id = ?",
      [Number(id)]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { success: false, message: "Product not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Product deleted successfully!",
    });
  } catch (error) {
    console.error("DELETE Product Error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to delete product" },
      { status: 500 }
    );
  }
}
