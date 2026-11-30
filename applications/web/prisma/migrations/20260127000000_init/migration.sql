-- CreateTable
CREATE TABLE "urls" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "original_url" TEXT NOT NULL,
    "shortened_url" TEXT NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "last_clicked_at" DATETIME,
    "click_count" INTEGER NOT NULL DEFAULT 0
);

-- CreateIndex
CREATE UNIQUE INDEX "urls_original_url_key" ON "urls"("original_url");

-- CreateIndex
CREATE UNIQUE INDEX "urls_shortened_url_key" ON "urls"("shortened_url");
