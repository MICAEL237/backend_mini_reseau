-- CreateTable
CREATE TABLE "coiffures" (
    "id" TEXT NOT NULL,
    "nom" VARCHAR(100),
    "images" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "prix" DECIMAL(10,2) NOT NULL,
    "createAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "coiffures_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "disponibles" (
    "id" TEXT NOT NULL,
    "date" TEXT NOT NULL,

    CONSTRAINT "disponibles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "creneaux" (
    "id" TEXT NOT NULL,
    "heureDebut" TEXT NOT NULL,
    "heureFin" TEXT NOT NULL,
    "disponibleId" TEXT NOT NULL,

    CONSTRAINT "creneaux_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "rendez_vous" (
    "id" TEXT NOT NULL,
    "dateId" TEXT NOT NULL,
    "creneauId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "rendez_vous_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "disponibles_date_key" ON "disponibles"("date");

-- CreateIndex
CREATE INDEX "creneaux_disponibleId_idx" ON "creneaux"("disponibleId");

-- CreateIndex
CREATE UNIQUE INDEX "creneaux_disponibleId_heureDebut_heureFin_key" ON "creneaux"("disponibleId", "heureDebut", "heureFin");

-- CreateIndex
CREATE INDEX "rendez_vous_userId_idx" ON "rendez_vous"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "rendez_vous_creneauId_dateId_key" ON "rendez_vous"("creneauId", "dateId");

-- AddForeignKey
ALTER TABLE "creneaux" ADD CONSTRAINT "creneaux_disponibleId_fkey" FOREIGN KEY ("disponibleId") REFERENCES "disponibles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rendez_vous" ADD CONSTRAINT "rendez_vous_dateId_fkey" FOREIGN KEY ("dateId") REFERENCES "disponibles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rendez_vous" ADD CONSTRAINT "rendez_vous_creneauId_fkey" FOREIGN KEY ("creneauId") REFERENCES "creneaux"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rendez_vous" ADD CONSTRAINT "rendez_vous_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
