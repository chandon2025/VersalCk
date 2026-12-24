import Records from '../components/common/Records';
import expenses from '../services/expenseService';
import incomes from '../services/incomeService';
export const Expenses = () => <Records key="e" kind="expense" service={expenses} />;
export const Income = () => <Records key="i" kind="income" service={incomes} />;
