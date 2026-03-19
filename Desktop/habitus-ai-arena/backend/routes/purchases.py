"""
Purchases routes — /api/v1/purchases/*
Matches frontend: api.purchases.create, api.purchases.confirm
"""
import time
import uuid
from fastapi import APIRouter
from pydantic import BaseModel
from typing import List

router = APIRouter()


class PurchaseCreate(BaseModel):
    product_ids: List[str]
    session_id: str


class PurchaseConfirm(BaseModel):
    razorpay_payment_id: str
    razorpay_order_id: str
    razorpay_signature: str


@router.post("")
async def create_purchase(body: PurchaseCreate):
    """Create a purchase order."""
    order_id = f"order-{uuid.uuid4().hex[:8]}"
    return {
        "data": {
            "order_id": order_id,
            "razorpay_order_id": f"order_test_{int(time.time())}",
            "attribution_tokens": [f"attr-{uuid.uuid4().hex[:6]}" for _ in body.product_ids],
            "amount_inr": 45000,
        }
    }


@router.post("/confirm")
async def confirm_purchase(body: PurchaseConfirm):
    """Confirm a Razorpay payment."""
    return {
        "data": {
            "purchase_id": f"purchase-{uuid.uuid4().hex[:8]}",
            "status": "completed",
        }
    }
