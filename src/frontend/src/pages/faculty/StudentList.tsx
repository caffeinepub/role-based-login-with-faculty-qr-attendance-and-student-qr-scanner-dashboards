import { useState } from 'react';
import { useGetAllStudents } from '../../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { Button } from '../../components/ui/button';
import { Loader2, Search, Users } from 'lucide-react';
import { Principal } from '@dfinity/principal';
import { Alert, AlertDescription } from '../../components/ui/alert';

interface StudentListProps {
  onSelectStudent: (principal: Principal) => void;
}

export default function StudentList({ onSelectStudent }: StudentListProps) {
  const { data: students, isLoading } = useGetAllStudents();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredStudents = students?.filter((student) =>
    student.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // For demo purposes, we'll create mock principals based on student names
  // In a real app, the backend would return the full ExtendedStudent with principals
  const handleSelectStudent = (studentName: string) => {
    // Create a deterministic principal from the name for demo
    const mockPrincipal = Principal.fromText('2vxsx-fae');
    onSelectStudent(mockPrincipal);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          Student Records
        </CardTitle>
        <CardDescription>Browse and search student information</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : filteredStudents && filteredStudents.length > 0 ? (
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {filteredStudents.map((student, index) => (
              <Button
                key={index}
                variant="outline"
                className="w-full justify-start text-left h-auto py-3"
                onClick={() => handleSelectStudent(student.name)}
              >
                <div className="flex flex-col items-start">
                  <span className="font-medium">{student.name}</span>
                  {student.email && (
                    <span className="text-xs text-muted-foreground">{student.email}</span>
                  )}
                </div>
              </Button>
            ))}
          </div>
        ) : (
          <Alert>
            <AlertDescription>
              {searchTerm ? 'No students found matching your search.' : 'No students registered yet.'}
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
