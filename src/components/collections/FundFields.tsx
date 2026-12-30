import Card from "@/components/ui/Card";
import TextField from "@/components/ui/TextField";
import type { Fund } from "@/constants/funds";

type FundFieldsProps = {
  fund: Fund;
  values: Record<string, unknown>;
  onChange: (field: string, value: string) => void;
};

const onlyAmount = (value: string) => value.replace(/[^\d.]/g, "");

// The amounts of one fund, with its receipt book. Used to submit and to approve a challan.
export default function FundFields({ fund, values, onChange }: FundFieldsProps) {
  const field = (name: string, label: string, isAmount = false) => (
    <TextField
      label={label}
      inputMode={isAmount ? "decimal" : undefined}
      placeholder={isAmount ? "0" : undefined}
      className="px-3 tabular-nums"
      value={String(values[`${fund.key}${name}`] ?? "")}
      onChange={(e) => onChange(`${fund.key}${name}`, isAmount ? onlyAmount(e.target.value) : e.target.value)}
    />
  );

  return (
    <Card title={fund.label}>
      <div className="space-y-3">
        {fund.hasBook && (
          <div className="grid grid-cols-3 gap-2">
            {field("ReceiptBookNumber", "Book no.")}
            {field("From", "From no.")}
            {field("To", "To no.")}
          </div>
        )}
        <div className="grid grid-cols-2 gap-2">
          {field("Cash", "Cash (₹)", true)}
          {field("Online", "Online (₹)", true)}
        </div>
      </div>
    </Card>
  );
}
