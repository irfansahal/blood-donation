import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

export interface Payment {
  _id: string
  session_id: string
  customer_email: string
  amount_total: number
  payment_date: string
  userName: string
  userRole: string
}

const amountFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

const formatDate = (value: string) => {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return "—"

  return date.toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  })
}

type PaymentsTableProps = {
  payments: Payment[]
}

const PaymentsTable = ({ payments }: PaymentsTableProps) => {
  return (
    <div className="overflow-hidden rounded-lg border border-border bg-background shadow-sm">
      <div className="bg-[#dc2626] px-4 py-4 sm:px-6">
        <h2 className="text-base font-bold text-white sm:text-lg">
          Funding Payments
        </h2>
      </div>

      <div className="p-4 sm:p-6">
        {payments.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            No payments found.
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="px-3 font-bold">#</TableHead>
                <TableHead className="px-3 font-bold">
                  Customer Email
                </TableHead>
                <TableHead className="px-3 font-bold">Amount</TableHead>
                <TableHead className="px-3 font-bold">Payment Date</TableHead>
                <TableHead className="px-3 font-bold">User Name</TableHead>
                <TableHead className="px-3 font-bold">User Role</TableHead>
                {/* <TableHead className="px-3 font-bold">Session ID</TableHead> */}
              </TableRow>
            </TableHeader>
            <TableBody>
              {payments.map((payment, index) => (
                <TableRow key={payment._id} className="even:bg-muted/50">
                  <TableCell className="px-3 py-3 text-muted-foreground">
                    {index + 1}
                  </TableCell>
                  <TableCell className="px-3 py-3 font-medium">
                    {payment.customer_email || "—"}
                  </TableCell>
                  <TableCell className="px-3 py-3 font-semibold text-[#dc2626]">
                    {amountFormatter.format(payment.amount_total ?? 0)}
                  </TableCell>
                  <TableCell className="px-3 py-3 text-muted-foreground">
                    {formatDate(payment.payment_date)}
                  </TableCell>
                  <TableCell className="px-3 py-3 font-medium">
                    {payment.userName || "—"}
                  </TableCell>
                  <TableCell className="px-3 py-3 capitalize">
                    {payment.userRole || "—"}
                  </TableCell>
                  {/* <TableCell className="max-w-56 px-3 py-3 text-xs break-all text-muted-foreground">
                    {payment.session_id || "—"}
                  </TableCell> */}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  )
}

export default PaymentsTable
