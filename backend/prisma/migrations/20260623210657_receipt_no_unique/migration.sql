/*
  Warnings:

  - A unique constraint covering the columns `[receiptNo]` on the table `StockTransaction` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "StockTransaction_receiptNo_key" ON "StockTransaction"("receiptNo");
