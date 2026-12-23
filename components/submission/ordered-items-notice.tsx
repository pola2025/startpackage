import { AlertCircle } from "lucide-react";
import { lockedWorkflowTypes } from "@/lib/design-confirm";

/** 정보를 고쳐도 확정·발주된 품목은 바뀌지 않는다는 안내 (수정 화면 공통) */
export function OrderedItemsNotice({
  workflows,
}: {
  workflows: { type: string; status: string }[];
}) {
  const locked = lockedWorkflowTypes(workflows);

  return (
    <div
      role="note"
      className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-rose-900"
    >
      <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-rose-600" />
      <div className="space-y-0.5 break-keep text-xs leading-relaxed md:text-sm">
        <p className="font-bold">
          이미 확정했거나 발주가 들어간 품목은 정보를 수정해도 바뀌지 않습니다.
        </p>
        {locked.length > 0 && (
          <p>
            지금 변경할 수 없는 품목: <strong>{locked.join(", ")}</strong>
          </p>
        )}
        <p>수정한 정보는 아직 확정하지 않은 품목을 제작할 때 사용됩니다.</p>
      </div>
    </div>
  );
}
