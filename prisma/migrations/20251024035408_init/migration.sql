-- CreateTable
CREATE TABLE "User" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "avatar" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "dob" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PromptRequest" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "brandName" TEXT NOT NULL,
    "tagline" TEXT,
    "productName" TEXT NOT NULL,
    "productDescription" TEXT NOT NULL,
    "style" TEXT,
    "aspectRatio" TEXT,
    "background" TEXT,
    "angle" TEXT,
    "lighting" TEXT,
    "camera" TEXT,
    "dof" TEXT,
    "surface" TEXT,
    "colors" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PromptRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PromptGenerated" (
    "id" SERIAL NOT NULL,
    "promptRequestId" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "scenePrompt" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "seed" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PromptGenerated_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ImageGenerated" (
    "id" SERIAL NOT NULL,
    "promptGeneratedId" INTEGER NOT NULL,
    "imageId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ImageGenerated_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- AddForeignKey
ALTER TABLE "PromptRequest" ADD CONSTRAINT "PromptRequest_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PromptGenerated" ADD CONSTRAINT "PromptGenerated_promptRequestId_fkey" FOREIGN KEY ("promptRequestId") REFERENCES "PromptRequest"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ImageGenerated" ADD CONSTRAINT "ImageGenerated_promptGeneratedId_fkey" FOREIGN KEY ("promptGeneratedId") REFERENCES "PromptGenerated"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
