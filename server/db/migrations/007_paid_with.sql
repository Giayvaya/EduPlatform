-- What the student chose to pay with. Empty for a purchase from before this was asked.
-- `method` says which payment service took the money, or 'test'.
ALTER TABLE purchases ADD paid_with text CHECK (paid_with IN ('visa', 'mastercard', 'mpu', 'kbzpay'));
