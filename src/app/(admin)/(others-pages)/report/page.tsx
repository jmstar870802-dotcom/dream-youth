
import ReportForm from "@/components/report/ReportForm";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import { CellReportDetailData, CellReportMasterData } from "@/types/types";
import CellReportHeaderEdit from "@/components/report/ReportHeader";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

import moment from 'moment';

export default async function ReportPage() {

    return (
        <div>
            <PageBreadcrumb pageTitle="셀 주간 보고" />
            <div className="min-h-screen rounded-2xl border border-gray-200 bg-white px-5 py-5 dark:border-gray-800 dark:bg-white/[0.03] xl:px-10 xl:py-5">
                <div className="mx-auto w-full">
                    <ReportForm />
                </div>
            </div>
           
        </div>
    );
}
