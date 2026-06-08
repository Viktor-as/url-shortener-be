-- CreateTable
CREATE TABLE `urls` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `short_code` VARCHAR(10) NOT NULL,
    `original_url` TEXT NOT NULL,
    `click_count` INTEGER NOT NULL DEFAULT 0,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `urls_short_code_key`(`short_code`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
