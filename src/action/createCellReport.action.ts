"use server";
import { revalidatePath, revalidateTag } from "next/cache";
export async function createCellReportAction(_: any, formData: FormData) {

  // 1. formData를 JSON 객체로 변환
  const data = Object.fromEntries(formData.entries());
  
  // 개별 변수가 필요하다면 구조 분해 할당을 사용하세요.
  const { writeDt, meetingPlace, weeks} = data;

  if (!writeDt || !meetingPlace) {
    return {
      status: false,
      error: "작성일 또는 셀모임 장소를 입력하세요.",
    };
  }

  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_SERVER_URL}/api/report/saveCellReport`,
      {
        method: "POST",
        body: JSON.stringify(data),
      }
    );

    if (!response.ok) {
      throw new Error(response.statusText);
    }
    revalidatePath('/report')
    //revalidateTag(`cellHeader-${weeks}`, "cell");
    
    return {
      status: true,
      error: "",
    };
  } catch (err) {
    return {
      status: false,
      error: `저장에 실패했습니다 : ${err}`,
    };
  }
}
