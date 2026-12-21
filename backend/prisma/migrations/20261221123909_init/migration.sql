-- CreateTable
CREATE TABLE "CareerPath" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "short" TEXT NOT NULL,
    "subtitle" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL,
    "priority" TEXT NOT NULL DEFAULT 'C',
    "rev" BIGINT NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CareerPath_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CareerRequirement" (
    "id" TEXT NOT NULL,
    "pathId" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "CareerRequirement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CareerMilestone" (
    "id" TEXT NOT NULL,
    "pathId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "date" TEXT,
    "label" TEXT NOT NULL,
    "note" TEXT,

    CONSTRAINT "CareerMilestone_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Competency" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "route" TEXT NOT NULL,

    CONSTRAINT "Competency_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PathCompetency" (
    "pathId" TEXT NOT NULL,
    "competencyId" TEXT NOT NULL,
    "weight" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "PathCompetency_pkey" PRIMARY KEY ("pathId","competencyId")
);

-- CreateTable
CREATE TABLE "Subject" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL,

    CONSTRAINT "Subject_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Course" (
    "id" TEXT NOT NULL,
    "subjectId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL,

    CONSTRAINT "Course_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Lesson" (
    "id" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "body" JSONB,
    "sortOrder" INTEGER NOT NULL,
    "retired" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "Lesson_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LessonCompetency" (
    "lessonId" TEXT NOT NULL,
    "competencyId" TEXT NOT NULL,

    CONSTRAINT "LessonCompetency_pkey" PRIMARY KEY ("lessonId","competencyId")
);

-- CreateTable
CREATE TABLE "QuestionBank" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "secPerQ" INTEGER NOT NULL,
    "defaultCount" INTEGER NOT NULL,

    CONSTRAINT "QuestionBank_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Question" (
    "id" TEXT NOT NULL,
    "topic" TEXT NOT NULL,
    "difficulty" TEXT NOT NULL,
    "prompt" TEXT NOT NULL,
    "passage" TEXT,
    "explanation" TEXT NOT NULL,
    "origin" TEXT NOT NULL DEFAULT 'latihan-buatan',
    "retired" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "Question_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QuestionOption" (
    "id" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "isCorrect" BOOLEAN NOT NULL,

    CONSTRAINT "QuestionOption_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QuestionBankItem" (
    "bankId" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,

    CONSTRAINT "QuestionBankItem_pkey" PRIMARY KEY ("bankId","questionId")
);

-- CreateTable
CREATE TABLE "CodingProblem" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "difficulty" TEXT NOT NULL,
    "pattern" TEXT NOT NULL,
    "topicId" TEXT NOT NULL,

    CONSTRAINT "CodingProblem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InterviewQuestion" (
    "id" TEXT NOT NULL,
    "set" TEXT NOT NULL,
    "prompt" TEXT NOT NULL,
    "hint" TEXT,

    CONSTRAINT "InterviewQuestion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Scholarship" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "country" TEXT NOT NULL,
    "level" TEXT NOT NULL,
    "coverage" TEXT NOT NULL,
    "eligibility" TEXT NOT NULL,
    "period" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "checkedOn" TEXT,
    "data" JSONB NOT NULL,

    CONSTRAINT "Scholarship_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InformationSource" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "publisher" TEXT NOT NULL,
    "groupName" TEXT NOT NULL,
    "verifiedOn" TEXT,
    "applicableYear" TEXT,
    "status" TEXT NOT NULL,
    "notes" TEXT,

    CONSTRAINT "InformationSource_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Roadmap" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "days" INTEGER NOT NULL,

    CONSTRAINT "Roadmap_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RoadmapWeek" (
    "id" TEXT NOT NULL,
    "roadmapId" TEXT NOT NULL,
    "index" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "objectives" JSONB NOT NULL,

    CONSTRAINT "RoadmapWeek_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ContentVersion" (
    "id" TEXT NOT NULL DEFAULT 'content',
    "hash" TEXT NOT NULL,
    "seededAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "counts" JSONB NOT NULL,

    CONSTRAINT "ContentVersion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WorkspaceSettings" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "theme" TEXT NOT NULL DEFAULT 'dark',
    "roadmapStart" DATE NOT NULL,
    "hoursMode" INTEGER NOT NULL DEFAULT 4,
    "ieltsTarget" DOUBLE PRECISION NOT NULL DEFAULT 7,
    "dayStart" TEXT NOT NULL DEFAULT '08:00',
    "freshnessDays" INTEGER NOT NULL DEFAULT 120,
    "weeklyGoalHours" DOUBLE PRECISION,
    "profile" JSONB NOT NULL,
    "extra" JSONB NOT NULL DEFAULT '{}',
    "rev" BIGINT NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WorkspaceSettings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ActiveTimer" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "running" BOOLEAN NOT NULL DEFAULT false,
    "startedAt" BIGINT,
    "accMs" BIGINT NOT NULL DEFAULT 0,
    "track" TEXT NOT NULL,
    "label" TEXT NOT NULL DEFAULT '',
    "pomodoroMin" INTEGER NOT NULL DEFAULT 25,
    "rev" BIGINT NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ActiveTimer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Deadline" (
    "id" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "kind" TEXT NOT NULL,
    "pathwayId" TEXT,
    "note" TEXT,
    "rev" BIGINT NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Deadline_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Task" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "minutes" INTEGER NOT NULL,
    "track" TEXT NOT NULL,
    "priority" TEXT NOT NULL,
    "done" BOOLEAN NOT NULL DEFAULT false,
    "note" TEXT,
    "order" INTEGER NOT NULL DEFAULT 0,
    "pathway" TEXT,
    "rev" BIGINT NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Task_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StudySession" (
    "id" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "minutes" INTEGER NOT NULL,
    "track" TEXT NOT NULL,
    "label" TEXT,
    "rev" BIGINT NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StudySession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PracticeAttempt" (
    "id" TEXT NOT NULL,
    "bank" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "mode" TEXT NOT NULL DEFAULT 'practice',
    "date" TIMESTAMP(3) NOT NULL,
    "score" INTEGER NOT NULL,
    "total" INTEGER NOT NULL,
    "durationSec" INTEGER NOT NULL,
    "perTopic" JSONB NOT NULL,
    "rev" BIGINT NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PracticeAttempt_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AttemptAnswer" (
    "attemptId" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "optionId" TEXT,
    "correct" BOOLEAN NOT NULL,
    "flagged" BOOLEAN NOT NULL DEFAULT false,
    "position" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "AttemptAnswer_pkey" PRIMARY KEY ("attemptId","questionId")
);

-- CreateTable
CREATE TABLE "Mistake" (
    "questionId" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "note" TEXT,
    "category" TEXT,
    "resolvedAt" TIMESTAMP(3),
    "retries" INTEGER NOT NULL DEFAULT 0,
    "nextReview" DATE,
    "rev" BIGINT NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Mistake_pkey" PRIMARY KEY ("questionId")
);

-- CreateTable
CREATE TABLE "Flashcard" (
    "id" TEXT NOT NULL,
    "deck" TEXT NOT NULL,
    "front" TEXT NOT NULL,
    "back" TEXT NOT NULL,
    "example" TEXT,
    "tag" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL,
    "rev" BIGINT NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Flashcard_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FlashcardState" (
    "cardId" TEXT NOT NULL,
    "due" DATE NOT NULL,
    "interval" INTEGER NOT NULL,
    "ease" DOUBLE PRECISION NOT NULL,
    "reps" INTEGER NOT NULL,
    "lapses" INTEGER NOT NULL,
    "last" DATE,
    "rev" BIGINT NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FlashcardState_pkey" PRIMARY KEY ("cardId")
);

-- CreateTable
CREATE TABLE "FlashcardReview" (
    "id" TEXT NOT NULL,
    "cardId" TEXT NOT NULL,
    "rating" TEXT NOT NULL,
    "at" TIMESTAMP(3) NOT NULL,
    "interval" INTEGER NOT NULL,
    "rev" BIGINT NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FlashcardReview_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "IELTSScore" (
    "id" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "source" TEXT NOT NULL,
    "sourceType" TEXT NOT NULL,
    "listening" DOUBLE PRECISION,
    "reading" DOUBLE PRECISION,
    "writing" DOUBLE PRECISION,
    "speaking" DOUBLE PRECISION,
    "note" TEXT,
    "rev" BIGINT NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "IELTSScore_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WritingDraft" (
    "key" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "rev" BIGINT NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WritingDraft_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "WritingDraftVersion" (
    "id" TEXT NOT NULL,
    "draftKey" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "words" INTEGER NOT NULL,
    "at" TIMESTAMP(3) NOT NULL,
    "rev" BIGINT NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WritingDraftVersion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InterviewAnswer" (
    "key" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "rev" BIGINT NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "InterviewAnswer_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "Note" (
    "key" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "rev" BIGINT NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Note_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "QuickNote" (
    "id" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "pinned" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL,
    "rev" BIGINT NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "QuickNote_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LearningBookmark" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "route" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL,
    "rev" BIGINT NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LearningBookmark_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LessonProgress" (
    "key" TEXT NOT NULL,
    "mastery" INTEGER NOT NULL,
    "rev" BIGINT NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LessonProgress_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "LessonVisit" (
    "key" TEXT NOT NULL,
    "at" TIMESTAMP(3) NOT NULL,
    "rev" BIGINT NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LessonVisit_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "ProgressCheck" (
    "key" TEXT NOT NULL,
    "done" BOOLEAN NOT NULL,
    "rev" BIGINT NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProgressCheck_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "CodingProgress" (
    "problemId" TEXT NOT NULL,
    "solved" BOOLEAN NOT NULL DEFAULT false,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "minutes" INTEGER,
    "solvedAt" DATE,
    "lastRating" TEXT,
    "notes" TEXT,
    "timeComplexity" TEXT,
    "spaceComplexity" TEXT,
    "solution" TEXT,
    "rev" BIGINT NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CodingProgress_pkey" PRIMARY KEY ("problemId")
);

-- CreateTable
CREATE TABLE "AcademicCourse" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "credits" DOUBLE PRECISION NOT NULL,
    "grade" TEXT,
    "category" TEXT NOT NULL,
    "semester" TEXT,
    "syllabus" TEXT,
    "evidence" TEXT,
    "rev" BIGINT NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AcademicCourse_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AcademicGap" (
    "key" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "plan" TEXT,
    "note" TEXT,
    "rev" BIGINT NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AcademicGap_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "Document" (
    "key" TEXT NOT NULL,
    "name" TEXT,
    "custom" BOOLEAN NOT NULL DEFAULT false,
    "pathways" TEXT[],
    "status" TEXT NOT NULL,
    "issueDate" DATE,
    "expiry" DATE,
    "note" TEXT,
    "reference" TEXT,
    "rev" BIGINT NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Document_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "Application" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "pathway" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "deadline" DATE,
    "nextAction" TEXT,
    "nextDate" DATE,
    "url" TEXT,
    "note" TEXT,
    "created" TIMESTAMP(3) NOT NULL,
    "rev" BIGINT NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Application_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ApplicationEvent" (
    "id" SERIAL NOT NULL,
    "applicationId" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "status" TEXT NOT NULL,
    "note" TEXT,
    "position" INTEGER NOT NULL,

    CONSTRAINT "ApplicationEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ScholarshipTracking" (
    "key" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "note" TEXT,
    "rev" BIGINT NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ScholarshipTracking_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "WeeklyReview" (
    "key" TEXT NOT NULL,
    "hours" DOUBLE PRECISION,
    "energy" INTEGER,
    "wins" TEXT,
    "missed" TEXT,
    "difficult" TEXT,
    "blockers" TEXT,
    "carryOver" TEXT,
    "adjust" TEXT,
    "savedAt" TIMESTAMP(3),
    "rev" BIGINT NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WeeklyReview_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "Decision" (
    "id" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "title" TEXT NOT NULL,
    "context" TEXT NOT NULL,
    "options" TEXT NOT NULL,
    "decision" TEXT NOT NULL,
    "reasoning" TEXT NOT NULL,
    "revisitOn" DATE,
    "outcome" TEXT,
    "rev" BIGINT NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Decision_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SourceCheck" (
    "key" TEXT NOT NULL,
    "checkedOn" DATE NOT NULL,
    "rev" BIGINT NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SourceCheck_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "RecommendationState" (
    "key" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "until" DATE,
    "rev" BIGINT NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RecommendationState_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "Tombstone" (
    "resource" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "rev" BIGINT NOT NULL DEFAULT 0,
    "deletedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Tombstone_pkey" PRIMARY KEY ("resource","key")
);

-- CreateTable
CREATE TABLE "BackupMetadata" (
    "id" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "schemaVersion" INTEGER NOT NULL,
    "itemCount" INTEGER NOT NULL,
    "note" TEXT,
    "snapshot" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BackupMetadata_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CareerRequirement_pathId_idx" ON "CareerRequirement"("pathId");

-- CreateIndex
CREATE INDEX "CareerMilestone_pathId_idx" ON "CareerMilestone"("pathId");

-- CreateIndex
CREATE INDEX "Course_subjectId_idx" ON "Course"("subjectId");

-- CreateIndex
CREATE INDEX "Lesson_courseId_idx" ON "Lesson"("courseId");

-- CreateIndex
CREATE INDEX "Question_topic_idx" ON "Question"("topic");

-- CreateIndex
CREATE INDEX "QuestionOption_questionId_idx" ON "QuestionOption"("questionId");

-- CreateIndex
CREATE INDEX "CodingProblem_pattern_idx" ON "CodingProblem"("pattern");

-- CreateIndex
CREATE INDEX "InterviewQuestion_set_idx" ON "InterviewQuestion"("set");

-- CreateIndex
CREATE INDEX "RoadmapWeek_roadmapId_idx" ON "RoadmapWeek"("roadmapId");

-- CreateIndex
CREATE INDEX "Deadline_date_idx" ON "Deadline"("date");

-- CreateIndex
CREATE INDEX "Deadline_rev_idx" ON "Deadline"("rev");

-- CreateIndex
CREATE INDEX "Task_date_idx" ON "Task"("date");

-- CreateIndex
CREATE INDEX "Task_rev_idx" ON "Task"("rev");

-- CreateIndex
CREATE INDEX "StudySession_date_idx" ON "StudySession"("date");

-- CreateIndex
CREATE INDEX "StudySession_rev_idx" ON "StudySession"("rev");

-- CreateIndex
CREATE INDEX "PracticeAttempt_date_idx" ON "PracticeAttempt"("date");

-- CreateIndex
CREATE INDEX "PracticeAttempt_rev_idx" ON "PracticeAttempt"("rev");

-- CreateIndex
CREATE INDEX "AttemptAnswer_questionId_idx" ON "AttemptAnswer"("questionId");

-- CreateIndex
CREATE INDEX "Mistake_rev_idx" ON "Mistake"("rev");

-- CreateIndex
CREATE INDEX "Flashcard_rev_idx" ON "Flashcard"("rev");

-- CreateIndex
CREATE INDEX "FlashcardState_due_idx" ON "FlashcardState"("due");

-- CreateIndex
CREATE INDEX "FlashcardState_rev_idx" ON "FlashcardState"("rev");

-- CreateIndex
CREATE INDEX "FlashcardReview_cardId_idx" ON "FlashcardReview"("cardId");

-- CreateIndex
CREATE INDEX "FlashcardReview_rev_idx" ON "FlashcardReview"("rev");

-- CreateIndex
CREATE INDEX "IELTSScore_rev_idx" ON "IELTSScore"("rev");

-- CreateIndex
CREATE INDEX "WritingDraft_rev_idx" ON "WritingDraft"("rev");

-- CreateIndex
CREATE INDEX "WritingDraftVersion_draftKey_idx" ON "WritingDraftVersion"("draftKey");

-- CreateIndex
CREATE INDEX "WritingDraftVersion_rev_idx" ON "WritingDraftVersion"("rev");

-- CreateIndex
CREATE INDEX "InterviewAnswer_rev_idx" ON "InterviewAnswer"("rev");

-- CreateIndex
CREATE INDEX "Note_rev_idx" ON "Note"("rev");

-- CreateIndex
CREATE INDEX "QuickNote_rev_idx" ON "QuickNote"("rev");

-- CreateIndex
CREATE INDEX "LearningBookmark_rev_idx" ON "LearningBookmark"("rev");

-- CreateIndex
CREATE INDEX "LessonProgress_rev_idx" ON "LessonProgress"("rev");

-- CreateIndex
CREATE INDEX "LessonVisit_rev_idx" ON "LessonVisit"("rev");

-- CreateIndex
CREATE INDEX "ProgressCheck_rev_idx" ON "ProgressCheck"("rev");

-- CreateIndex
CREATE INDEX "CodingProgress_rev_idx" ON "CodingProgress"("rev");

-- CreateIndex
CREATE INDEX "AcademicCourse_rev_idx" ON "AcademicCourse"("rev");

-- CreateIndex
CREATE INDEX "AcademicGap_rev_idx" ON "AcademicGap"("rev");

-- CreateIndex
CREATE INDEX "Document_rev_idx" ON "Document"("rev");

-- CreateIndex
CREATE INDEX "Application_status_idx" ON "Application"("status");

-- CreateIndex
CREATE INDEX "Application_rev_idx" ON "Application"("rev");

-- CreateIndex
CREATE INDEX "ApplicationEvent_applicationId_idx" ON "ApplicationEvent"("applicationId");

-- CreateIndex
CREATE INDEX "ScholarshipTracking_rev_idx" ON "ScholarshipTracking"("rev");

-- CreateIndex
CREATE INDEX "WeeklyReview_rev_idx" ON "WeeklyReview"("rev");

-- CreateIndex
CREATE INDEX "Decision_rev_idx" ON "Decision"("rev");

-- CreateIndex
CREATE INDEX "SourceCheck_rev_idx" ON "SourceCheck"("rev");

-- CreateIndex
CREATE INDEX "RecommendationState_rev_idx" ON "RecommendationState"("rev");

-- CreateIndex
CREATE INDEX "Tombstone_rev_idx" ON "Tombstone"("rev");

-- AddForeignKey
ALTER TABLE "CareerRequirement" ADD CONSTRAINT "CareerRequirement_pathId_fkey" FOREIGN KEY ("pathId") REFERENCES "CareerPath"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CareerMilestone" ADD CONSTRAINT "CareerMilestone_pathId_fkey" FOREIGN KEY ("pathId") REFERENCES "CareerPath"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PathCompetency" ADD CONSTRAINT "PathCompetency_pathId_fkey" FOREIGN KEY ("pathId") REFERENCES "CareerPath"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PathCompetency" ADD CONSTRAINT "PathCompetency_competencyId_fkey" FOREIGN KEY ("competencyId") REFERENCES "Competency"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Course" ADD CONSTRAINT "Course_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "Subject"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Lesson" ADD CONSTRAINT "Lesson_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LessonCompetency" ADD CONSTRAINT "LessonCompetency_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "Lesson"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LessonCompetency" ADD CONSTRAINT "LessonCompetency_competencyId_fkey" FOREIGN KEY ("competencyId") REFERENCES "Competency"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuestionOption" ADD CONSTRAINT "QuestionOption_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "Question"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuestionBankItem" ADD CONSTRAINT "QuestionBankItem_bankId_fkey" FOREIGN KEY ("bankId") REFERENCES "QuestionBank"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuestionBankItem" ADD CONSTRAINT "QuestionBankItem_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "Question"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RoadmapWeek" ADD CONSTRAINT "RoadmapWeek_roadmapId_fkey" FOREIGN KEY ("roadmapId") REFERENCES "Roadmap"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AttemptAnswer" ADD CONSTRAINT "AttemptAnswer_attemptId_fkey" FOREIGN KEY ("attemptId") REFERENCES "PracticeAttempt"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApplicationEvent" ADD CONSTRAINT "ApplicationEvent_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "Application"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- ------------------------------------------------------------------
-- Change feed: one global, monotonically increasing revision.
-- Every insert/update of a synced table takes the next value, so a client
-- can ask for "everything with rev > N" across all tables.
-- ------------------------------------------------------------------
CREATE SEQUENCE "atha_rev" AS BIGINT;

CREATE OR REPLACE FUNCTION atha_bump_rev() RETURNS trigger AS $$
BEGIN
  NEW."rev" := nextval('atha_rev');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER "CareerPath_rev" BEFORE INSERT OR UPDATE ON "CareerPath" FOR EACH ROW EXECUTE FUNCTION atha_bump_rev();
CREATE TRIGGER "WorkspaceSettings_rev" BEFORE INSERT OR UPDATE ON "WorkspaceSettings" FOR EACH ROW EXECUTE FUNCTION atha_bump_rev();
CREATE TRIGGER "ActiveTimer_rev" BEFORE INSERT OR UPDATE ON "ActiveTimer" FOR EACH ROW EXECUTE FUNCTION atha_bump_rev();
CREATE TRIGGER "Deadline_rev" BEFORE INSERT OR UPDATE ON "Deadline" FOR EACH ROW EXECUTE FUNCTION atha_bump_rev();
CREATE TRIGGER "Task_rev" BEFORE INSERT OR UPDATE ON "Task" FOR EACH ROW EXECUTE FUNCTION atha_bump_rev();
CREATE TRIGGER "StudySession_rev" BEFORE INSERT OR UPDATE ON "StudySession" FOR EACH ROW EXECUTE FUNCTION atha_bump_rev();
CREATE TRIGGER "PracticeAttempt_rev" BEFORE INSERT OR UPDATE ON "PracticeAttempt" FOR EACH ROW EXECUTE FUNCTION atha_bump_rev();
CREATE TRIGGER "Mistake_rev" BEFORE INSERT OR UPDATE ON "Mistake" FOR EACH ROW EXECUTE FUNCTION atha_bump_rev();
CREATE TRIGGER "Flashcard_rev" BEFORE INSERT OR UPDATE ON "Flashcard" FOR EACH ROW EXECUTE FUNCTION atha_bump_rev();
CREATE TRIGGER "FlashcardState_rev" BEFORE INSERT OR UPDATE ON "FlashcardState" FOR EACH ROW EXECUTE FUNCTION atha_bump_rev();
CREATE TRIGGER "FlashcardReview_rev" BEFORE INSERT OR UPDATE ON "FlashcardReview" FOR EACH ROW EXECUTE FUNCTION atha_bump_rev();
CREATE TRIGGER "IELTSScore_rev" BEFORE INSERT OR UPDATE ON "IELTSScore" FOR EACH ROW EXECUTE FUNCTION atha_bump_rev();
CREATE TRIGGER "WritingDraft_rev" BEFORE INSERT OR UPDATE ON "WritingDraft" FOR EACH ROW EXECUTE FUNCTION atha_bump_rev();
CREATE TRIGGER "WritingDraftVersion_rev" BEFORE INSERT OR UPDATE ON "WritingDraftVersion" FOR EACH ROW EXECUTE FUNCTION atha_bump_rev();
CREATE TRIGGER "InterviewAnswer_rev" BEFORE INSERT OR UPDATE ON "InterviewAnswer" FOR EACH ROW EXECUTE FUNCTION atha_bump_rev();
CREATE TRIGGER "Note_rev" BEFORE INSERT OR UPDATE ON "Note" FOR EACH ROW EXECUTE FUNCTION atha_bump_rev();
CREATE TRIGGER "QuickNote_rev" BEFORE INSERT OR UPDATE ON "QuickNote" FOR EACH ROW EXECUTE FUNCTION atha_bump_rev();
CREATE TRIGGER "LearningBookmark_rev" BEFORE INSERT OR UPDATE ON "LearningBookmark" FOR EACH ROW EXECUTE FUNCTION atha_bump_rev();
CREATE TRIGGER "LessonProgress_rev" BEFORE INSERT OR UPDATE ON "LessonProgress" FOR EACH ROW EXECUTE FUNCTION atha_bump_rev();
CREATE TRIGGER "LessonVisit_rev" BEFORE INSERT OR UPDATE ON "LessonVisit" FOR EACH ROW EXECUTE FUNCTION atha_bump_rev();
CREATE TRIGGER "ProgressCheck_rev" BEFORE INSERT OR UPDATE ON "ProgressCheck" FOR EACH ROW EXECUTE FUNCTION atha_bump_rev();
CREATE TRIGGER "CodingProgress_rev" BEFORE INSERT OR UPDATE ON "CodingProgress" FOR EACH ROW EXECUTE FUNCTION atha_bump_rev();
CREATE TRIGGER "AcademicCourse_rev" BEFORE INSERT OR UPDATE ON "AcademicCourse" FOR EACH ROW EXECUTE FUNCTION atha_bump_rev();
CREATE TRIGGER "AcademicGap_rev" BEFORE INSERT OR UPDATE ON "AcademicGap" FOR EACH ROW EXECUTE FUNCTION atha_bump_rev();
CREATE TRIGGER "Document_rev" BEFORE INSERT OR UPDATE ON "Document" FOR EACH ROW EXECUTE FUNCTION atha_bump_rev();
CREATE TRIGGER "Application_rev" BEFORE INSERT OR UPDATE ON "Application" FOR EACH ROW EXECUTE FUNCTION atha_bump_rev();
CREATE TRIGGER "ScholarshipTracking_rev" BEFORE INSERT OR UPDATE ON "ScholarshipTracking" FOR EACH ROW EXECUTE FUNCTION atha_bump_rev();
CREATE TRIGGER "WeeklyReview_rev" BEFORE INSERT OR UPDATE ON "WeeklyReview" FOR EACH ROW EXECUTE FUNCTION atha_bump_rev();
CREATE TRIGGER "Decision_rev" BEFORE INSERT OR UPDATE ON "Decision" FOR EACH ROW EXECUTE FUNCTION atha_bump_rev();
CREATE TRIGGER "SourceCheck_rev" BEFORE INSERT OR UPDATE ON "SourceCheck" FOR EACH ROW EXECUTE FUNCTION atha_bump_rev();
CREATE TRIGGER "RecommendationState_rev" BEFORE INSERT OR UPDATE ON "RecommendationState" FOR EACH ROW EXECUTE FUNCTION atha_bump_rev();
CREATE TRIGGER "Tombstone_rev" BEFORE INSERT OR UPDATE ON "Tombstone" FOR EACH ROW EXECUTE FUNCTION atha_bump_rev();
