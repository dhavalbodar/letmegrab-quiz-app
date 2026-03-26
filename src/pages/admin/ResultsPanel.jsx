import { Users } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import DataTableImport from 'react-data-table-component';

export function ResultsPanel({ results }) {
  const DataTable = DataTableImport?.default ?? DataTableImport;

  const columns = [
    {
      name: 'Participant',
      selector: (row) => row.userName,
      sortable: true,
      wrap: true
    },
    {
      name: 'Score',
      selector: (row) => row.correct,
      sortable: true,
      cell: (row) => `${row.correct} / ${row.total} (${Number(row.percentage).toFixed(0)}%)`
    },
    {
      name: 'Attempted On',
      selector: (row) => row.timestamp,
      sortable: true,
      cell: (row) => new Date(row.timestamp).toLocaleString(),
      wrap: true
    }
  ];

  const data = results.slice().reverse();

  const customStyles = {
    table: { style: { backgroundColor: 'transparent' } },
    headRow: { style: { backgroundColor: '#f9fafb', borderBottomColor: '#e5e7eb' } },
    headCells: { style: { color: '#4b5563', fontSize: '0.875rem', fontWeight: 500, padding: '16px' } },
    rows: { style: { fontSize: '0.95rem' } },
    cells: { style: { padding: '16px' } },
    pagination: { style: { borderTopColor: '#e5e7eb' } }
  };

  return (
    <Card className="w-full">
      <CardHeader className="bg-white border-b border-gray-100">
        <CardTitle className="text-xl text-gray-800">User Submissions</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {results.length === 0 ? (
          <div className="text-center p-10 text-gray-500">
            <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p>No results recorded yet.</p>
          </div>
        ) : (
          <DataTable
            columns={columns}
            data={data}
            pagination
            paginationPerPage={10}
            paginationRowsPerPageOptions={[5, 10, 20, 50]}
            highlightOnHover
            striped
            dense={false}
            responsive
            customStyles={customStyles}
          />
        )}
      </CardContent>
    </Card>
  );
}

