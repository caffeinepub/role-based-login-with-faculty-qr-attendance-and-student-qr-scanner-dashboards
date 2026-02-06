import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import GenerateSessionQRCard from './GenerateSessionQRCard';
import StudentList from './StudentList';
import StudentDetailPanel from './StudentDetailPanel';
import { Principal } from '@dfinity/principal';

export default function FacultyDashboard() {
  const [selectedStudentPrincipal, setSelectedStudentPrincipal] = useState<Principal | null>(null);

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Faculty Dashboard</h1>
        <p className="text-muted-foreground">Manage attendance sessions and view student records</p>
      </div>

      <Tabs defaultValue="qr" className="space-y-6">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="qr">Generate QR</TabsTrigger>
          <TabsTrigger value="students">Student Records</TabsTrigger>
        </TabsList>

        <TabsContent value="qr" className="space-y-6">
          <GenerateSessionQRCard />
        </TabsContent>

        <TabsContent value="students" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <StudentList onSelectStudent={setSelectedStudentPrincipal} />
            {selectedStudentPrincipal && (
              <StudentDetailPanel studentPrincipal={selectedStudentPrincipal} />
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
