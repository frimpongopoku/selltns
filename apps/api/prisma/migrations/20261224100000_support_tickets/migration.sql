-- AlterTable
ALTER TABLE "support_messages" ADD COLUMN     "kind" TEXT NOT NULL DEFAULT 'question',
ADD COLUMN     "status" TEXT NOT NULL DEFAULT 'new',
ADD COLUMN     "user_agent" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "github_issue_number" INTEGER,
ADD COLUMN     "github_issue_url" TEXT,
ADD COLUMN     "resolved_at" TIMESTAMP(3),
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- CreateIndex
CREATE INDEX "support_messages_status_created_at_idx" ON "support_messages"("status", "created_at");

-- CreateIndex
CREATE INDEX "support_messages_github_issue_number_idx" ON "support_messages"("github_issue_number");
