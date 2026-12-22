import { FileText, PenLine, Pill, ScanText } from 'lucide-react'
import { useLocation } from 'react-router-dom'

import useLanguage from '../context/useLanguage.js'
import Button from '../components/Button.jsx'
import Card from '../components/Card.jsx'
import EmptyState from '../components/EmptyState.jsx'
import ResultDashboard from '../components/ResultDashboard.jsx'
import {
  buildHandwrittenPrescriptionReport,
  buildPrescriptionReport,
  HANDWRITTEN_PRESCRIPTION_FILE_NAME,
  PRESCRIPTION_FILE_NAME,
} from '../utils/pdfReport.js'
import {
  getMedicineUsage,
  getMedicineSideEffects,
} from '../utils/medicineLookup.js'

function PrescriptionResult() {
  const { language, locale, t } = useLanguage()
  const location = useLocation()
  const { response, imageUrl } = location.state ?? {}
  const prescription = response?.data
  const isHandwritten = Boolean(prescription?.isHandwritten)

  if (!response || !prescription || !Array.isArray(prescription.medicines)) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <EmptyState
          icon={FileText}
          title={t('rxResult.emptyTitle')}
          description={t('rxResult.emptyDesc')}
          action={
            <Button to="/prescription" icon={ScanText}>
              {t('rxResult.emptyCta')}
            </Button>
          }
        />
      </div>
    )
  }

  const disclaimerText = isHandwritten
    ? t('rxScanner.demoNotice')
    : t('rxResult.ocrDisclaimer')

  const meta = isHandwritten
    ? [
        { label: t('rxResult.meta.patient'), value: prescription.patientName },
        { label: t('rxResult.meta.doctor'), value: prescription.doctorName },
        { label: t('rxResult.meta.organization'), value: prescription.organization },
        { label: t('rxResult.meta.rxNo'), value: prescription.prescriptionNumber },
        { label: t('rxResult.meta.date'), value: prescription.issuedDate },
      ].filter((item) => Boolean(item.value))
    : [
        {
          label: t('rxResult.meta.patient'),
          value: prescription.patientAge
            ? `${prescription.patientName} (${prescription.patientAge})`
            : prescription.patientName,
        },
        { label: t('rxResult.meta.doctor'), value: prescription.doctorName },
        { label: t('rxResult.meta.organization'), value: prescription.organization },
        { label: t('rxResult.meta.rxNo'), value: prescription.prescriptionNumber },
      ]

  return (
    <ResultDashboard
      icon={isHandwritten ? PenLine : FileText}
      eyebrow={isHandwritten ? t('rxResult.eyebrowHw') : t('rxResult.eyebrowOcr')}
      title={isHandwritten ? t('rxResult.titleHw') : t('rxResult.titleOcr')}
      typeLabel={isHandwritten ? t('rxResult.typeHw') : t('rxResult.typeOcr')}
      resultName={prescription.prescriptionNumber}
      resultDetail={t('rxResult.issuedOn', { date: prescription.issuedDate })}
      confidence={null}
      imageUrl={imageUrl}
      imageAlt={t('rxResult.imageAlt')}
      status={prescription.status}
      response={response}
      result={prescription}
      meta={meta}
      scanAnotherPath="/prescription"
      scanAnotherLabel={t('rxResult.scanAnother')}
      onDownloadReport={() =>
        isHandwritten
          ? buildHandwrittenPrescriptionReport({
              prescription,
              imageUrl,
              disclaimerText,
              t,
              language,
              locale,
            })
          : buildPrescriptionReport({
              prescription,
              imageUrl,
              disclaimerText,
              t,
              language,
              locale,
            })
      }
      pdfFileName={
        isHandwritten
          ? HANDWRITTEN_PRESCRIPTION_FILE_NAME
          : PRESCRIPTION_FILE_NAME
      }
      disclaimer={disclaimerText}
    >
      <div className="space-y-8">
        <div>
          <h4 className="text-sm font-bold uppercase tracking-wide text-slate-500">
            {t('rxResult.detectedMedicines')}
          </h4>
          <div className="mt-4 grid gap-6 md:grid-cols-2">
            {prescription.medicines.map((medicine, index) => (
              <Card key={`${medicine.medicineName}-${index}`} className="p-6">
                <div className="flex items-center gap-3">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-sky-100 text-sky-700">
                    <Pill aria-hidden className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs uppercase tracking-wide text-slate-400">
                      {t('rxResult.medicineNumber', { index: index + 1 })}
                    </p>
                    <h3 className="truncate font-bold text-slate-900">
                      {medicine.medicineName}
                    </h3>
                  </div>
                </div>

                <dl className="mt-4 divide-y divide-slate-100 text-sm">
                  <div className="flex items-center justify-between gap-4 py-2.5">
                    <dt className="font-medium text-slate-500">{t('rxResult.tabletName')}</dt>
                    <dd className="text-right font-semibold text-slate-800">
                      {medicine.medicineName}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4 py-2.5">
                    <dt className="font-medium text-slate-500">{t('rxResult.dosage')}</dt>
                    <dd className="text-right font-medium text-slate-800">
                      {medicine.dosage || t('rxResult.asPrescribed')}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-4 py-2.5">
                    <dt className="font-medium text-slate-500">{t('rxResult.usage')}</dt>
                    <dd className="max-w-[65%] text-right font-medium text-slate-800">
                      {getMedicineUsage(medicine, language)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4 py-2.5">
                    <dt className="font-medium text-slate-500">{t('rxResult.duration')}</dt>
                    <dd className="text-right font-medium text-slate-800">
                      {medicine.duration || t('rxResult.courseDuration')}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-4 py-2.5">
                    <dt className="font-medium text-slate-500">{t('rxResult.sideEffects')}</dt>
                    <dd className="max-w-[65%] text-right font-medium text-rose-600">
                      {getMedicineSideEffects(medicine, language)}
                    </dd>
                  </div>
                </dl>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </ResultDashboard>
  )
}

export default PrescriptionResult