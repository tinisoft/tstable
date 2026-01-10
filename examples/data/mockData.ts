export interface Employee {
  id: number;
  name: string;
  email: string;
  department: string;
  position: string;
  salary: number;
  hireDate: string;
  status: 'Active' | 'Inactive' | 'Pending' | 'On Leave' | 'Remote' | 'Contract';
  country: string;
  city: string;
  performance: number;
  age: number;
  isManager: boolean;
  managerId?: number;
  phone?: string;
  address?: string;
  skills?: string[];
  certifications?: string[];
  projectCount?: number;
  overtime?: number;
  bonus?: number;
  teamSize?: number;
  yearsOfExperience?: number;
  education?: string;
  languages?: string[];
  workMode?: 'Office' | 'Remote' | 'Hybrid';
  contractType?: 'Full-time' | 'Part-time' | 'Contract' | 'Intern';
  lastReviewDate?: string;
  nextReviewDate?: string;
  rating?: number;
  vacationDays?: number;
  sickDays?: number;
  profileImage?: string;
  notes?: string;
}

const departments = [
  'Engineering',
  'Sales',
  'Marketing',
  'HR',
  'Finance',
  'Operations',
  'Support',
  'Product',
  'Design',
  'Legal',
  'Research',
  'Quality Assurance',
  'Security',
  'Data Science',
  'DevOps',
  'Customer Success',
];

const positions = [
  'CEO',
  'CTO',
  'CFO',
  'VP of Engineering',
  'VP of Sales',
  'VP of Marketing',
  'Director',
  'Senior Manager',
  'Manager',
  'Team Lead',
  'Senior Engineer',
  'Senior Developer',
  'Senior Analyst',
  'Engineer',
  'Developer',
  'Analyst',
  'Designer',
  'Specialist',
  'Coordinator',
  'Associate',
  'Junior Developer',
  'Junior Analyst',
  'Intern',
  'Contractor',
];

const statuses: Employee['status'][] = [
  'Active',
  'Inactive',
  'Pending',
  'On Leave',
  'Remote',
  'Contract',
];

const countries = [
  'USA',
  'UK',
  'Germany',
  'France',
  'Japan',
  'Canada',
  'Australia',
  'India',
  'Brazil',
  'Mexico',
  'Spain',
  'Italy',
  'Netherlands',
  'Sweden',
  'Singapore',
  'South Korea',
];

const cities: Record<string, string[]> = {
  USA: ['New York', 'San Francisco', 'Los Angeles', 'Chicago', 'Boston', 'Seattle', 'Austin', 'Denver', 'Miami'],
  UK: ['London', 'Manchester', 'Birmingham', 'Edinburgh', 'Bristol', 'Leeds'],
  Germany: ['Berlin', 'Munich', 'Hamburg', 'Frankfurt', 'Cologne', 'Stuttgart'],
  France: ['Paris', 'Lyon', 'Marseille', 'Toulouse', 'Nice', 'Bordeaux'],
  Japan: ['Tokyo', 'Osaka', 'Kyoto', 'Yokohama', 'Nagoya', 'Fukuoka'],
  Canada: ['Toronto', 'Vancouver', 'Montreal', 'Calgary', 'Ottawa', 'Edmonton'],
  Australia: ['Sydney', 'Melbourne', 'Brisbane', 'Perth', 'Adelaide', 'Canberra'],
  India: ['Mumbai', 'Bangalore', 'Delhi', 'Hyderabad', 'Chennai', 'Pune'],
  Brazil: ['São Paulo', 'Rio de Janeiro', 'Brasília', 'Salvador', 'Fortaleza'],
  Mexico: ['Mexico City', 'Guadalajara', 'Monterrey', 'Cancun', 'Puebla'],
  Spain: ['Madrid', 'Barcelona', 'Valencia', 'Seville', 'Bilbao'],
  Italy: ['Rome', 'Milan', 'Naples', 'Turin', 'Florence', 'Venice'],
  Netherlands: ['Amsterdam', 'Rotterdam', 'The Hague', 'Utrecht', 'Eindhoven'],
  Sweden: ['Stockholm', 'Gothenburg', 'Malmö', 'Uppsala', 'Västerås'],
  Singapore: ['Singapore'],
  'South Korea': ['Seoul', 'Busan', 'Incheon', 'Daegu', 'Daejeon'],
};

const firstNames = [
  // American/Western
  'James', 'Mary', 'John', 'Patricia', 'Robert', 'Jennifer', 'Michael', 'Linda',
  'William', 'Elizabeth', 'David', 'Barbara', 'Richard', 'Susan', 'Joseph', 'Jessica',
  'Thomas', 'Sarah', 'Charles', 'Karen', 'Christopher', 'Nancy', 'Daniel', 'Lisa',
  'Matthew', 'Betty', 'Anthony', 'Margaret', 'Mark', 'Sandra', 'Donald', 'Ashley',
  'Steven', 'Kimberly', 'Paul', 'Emily', 'Andrew', 'Donna', 'Joshua', 'Michelle',
  'Kenneth', 'Carol', 'Kevin', 'Amanda', 'Brian', 'Dorothy', 'George', 'Melissa',
  'Edward', 'Deborah', 'Ronald', 'Stephanie', 'Timothy', 'Rebecca', 'Jason', 'Sharon',
  
  // International
  'Mohammed', 'Wei', 'Yuki', 'Raj', 'Elena', 'Carlos', 'Sofia', 'Ahmed',
  'Aisha', 'Li', 'Hiroshi', 'Priya', 'Miguel', 'Ana', 'Hassan', 'Fatima',
  'Chen', 'Sakura', 'Amit', 'Isabella', 'Diego', 'Marta', 'Omar', 'Leila',
  'Zhang', 'Kenji', 'Sanjay', 'Lucia', 'Juan', 'Carmen', 'Ali', 'Yasmin',
  'Wang', 'Hana', 'Vikram', 'Gabriela', 'Jose', 'Rosa', 'Khalid', 'Noor',
  'Liu', 'Akiko', 'Ravi', 'Valentina', 'Luis', 'Pilar', 'Tariq', 'Amina',
];

const lastNames = [
  // Western
  'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis',
  'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas',
  'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee', 'Thompson', 'White', 'Harris',
  'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson', 'Walker', 'Young', 'Allen',
  'King', 'Wright', 'Scott', 'Torres', 'Nguyen', 'Hill', 'Flores', 'Green',
  
  // International
  'Khan', 'Chen', 'Patel', 'Kumar', 'Singh', 'Yamamoto', 'Müller', 'Schmidt',
  'Silva', 'Santos', 'Fernandez', 'Rossi', 'Russo', 'Ferrari', 'Esposito', 'Bianchi',
  'Cohen', 'Levy', 'Dubois', 'Leroy', 'Moreau', 'Simon', 'Laurent', 'Lefebvre',
  'Kim', 'Park', 'Tanaka', 'Suzuki', 'Sato', 'Takahashi', 'Watanabe', 'Ito',
  'O\'Brien', 'Murphy', 'Kelly', 'Sullivan', 'McCarthy', 'O\'Connor', 'Reilly',
];

const skills = [
  // Technical
  'JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C#', 'Ruby', 'PHP', 'Go', 'Rust',
  'React', 'Vue.js', 'Angular', 'Node.js', 'Express', 'Django', 'Flask', 'Spring',
  'Docker', 'Kubernetes', 'AWS', 'Azure', 'GCP', 'Jenkins', 'Git', 'CI/CD',
  'SQL', 'MongoDB', 'PostgreSQL', 'Redis', 'Elasticsearch', 'GraphQL', 'REST API',
  'Machine Learning', 'Data Science', 'AI', 'Deep Learning', 'TensorFlow', 'PyTorch',
  
  // Business
  'Project Management', 'Agile', 'Scrum', 'Leadership', 'Team Management', 'Strategic Planning',
  'Business Analysis', 'Financial Analysis', 'Market Research', 'Sales', 'Marketing',
  'Customer Relations', 'Communication', 'Presentation', 'Negotiation', 'Problem Solving',
  
  // Design
  'UI/UX Design', 'Figma', 'Adobe XD', 'Photoshop', 'Illustrator', 'Sketch',
  'Wireframing', 'Prototyping', 'User Research', 'Design Systems',
];

const certifications = [
  'PMP', 'PRINCE2', 'Scrum Master', 'Product Owner', 'AWS Certified', 'Azure Certified',
  'Google Cloud Certified', 'CISSP', 'CISA', 'CompTIA Security+', 'CEH',
  'CPA', 'CFA', 'MBA', 'Six Sigma Black Belt', 'Six Sigma Green Belt',
  'ITIL', 'Salesforce Certified', 'HubSpot Certified', 'Google Analytics',
  'Oracle Certified', 'Microsoft Certified', 'Cisco CCNA', 'Cisco CCNP',
];

const education = [
  'High School',
  'Associate Degree',
  'Bachelor of Science',
  'Bachelor of Arts',
  'Bachelor of Engineering',
  'Bachelor of Business Administration',
  'Master of Science',
  'Master of Arts',
  'Master of Business Administration',
  'Master of Engineering',
  'PhD in Computer Science',
  'PhD in Engineering',
  'PhD in Business',
  'Bootcamp Graduate',
  'Self-Taught',
];

const languages = [
  'English', 'Spanish', 'Mandarin', 'French', 'German', 'Japanese', 'Portuguese',
  'Russian', 'Arabic', 'Hindi', 'Korean', 'Italian', 'Dutch', 'Swedish',
  'Turkish', 'Polish', 'Vietnamese', 'Thai', 'Indonesian',
];

const workModes: ('Office' | 'Remote' | 'Hybrid')[] = ['Office', 'Remote', 'Hybrid'];
const contractTypes: ('Full-time' | 'Part-time' | 'Contract' | 'Intern')[] = [
  'Full-time',
  'Part-time',
  'Contract',
  'Intern',
];

// Helper function to get random items from array
const getRandomItems = <T>(arr: T[], count: number): T[] => {
  const shuffled = [...arr].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
};

// Helper function to generate phone number
const generatePhone = (country: string): string => {
  const formats: Record<string, string> = {
    USA: `+1 (${Math.floor(Math.random() * 900) + 100}) ${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 9000) + 1000}`,
    UK: `+44 ${Math.floor(Math.random() * 9000) + 1000} ${Math.floor(Math.random() * 900000) + 100000}`,
    Germany: `+49 ${Math.floor(Math.random() * 9000) + 1000} ${Math.floor(Math.random() * 9000000) + 1000000}`,
    France: `+33 ${Math.floor(Math.random() * 9) + 1} ${Math.floor(Math.random() * 90) + 10} ${Math.floor(Math.random() * 90) + 10} ${Math.floor(Math.random() * 90) + 10} ${Math.floor(Math.random() * 90) + 10}`,
  };
  return formats[country] || `+${Math.floor(Math.random() * 900) + 100} ${Math.floor(Math.random() * 9000000) + 1000000}`;
};

// Helper function to generate salary based on position
const getSalaryRange = (position: string): { min: number; max: number } => {
  const ranges: Record<string, { min: number; max: number }> = {
    'CEO': { min: 300000, max: 800000 },
    'CTO': { min: 250000, max: 600000 },
    'CFO': { min: 250000, max: 600000 },
    'VP of Engineering': { min: 200000, max: 400000 },
    'VP of Sales': { min: 180000, max: 400000 },
    'VP of Marketing': { min: 180000, max: 400000 },
    'Director': { min: 150000, max: 300000 },
    'Senior Manager': { min: 120000, max: 250000 },
    'Manager': { min: 90000, max: 180000 },
    'Team Lead': { min: 85000, max: 150000 },
    'Senior Engineer': { min: 100000, max: 180000 },
    'Senior Developer': { min: 100000, max: 180000 },
    'Senior Analyst': { min: 90000, max: 150000 },
    'Engineer': { min: 70000, max: 120000 },
    'Developer': { min: 70000, max: 120000 },
    'Analyst': { min: 60000, max: 100000 },
    'Designer': { min: 60000, max: 110000 },
    'Specialist': { min: 55000, max: 95000 },
    'Coordinator': { min: 50000, max: 80000 },
    'Associate': { min: 45000, max: 75000 },
    'Junior Developer': { min: 50000, max: 80000 },
    'Junior Analyst': { min: 45000, max: 70000 },
    'Intern': { min: 30000, max: 50000 },
    'Contractor': { min: 60000, max: 150000 },
  };
  return ranges[position] || { min: 40000, max: 100000 };
};

// Generate a random date between two dates
const randomDate = (start: Date, end: Date): string => {
  const date = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
  return date.toISOString().split('T')[0];
};

export const generateMockData = (count: number = 1000): Employee[] => {
  const employees: Employee[] = [];
  const managers: number[] = [];

  for (let i = 0; i < count; i++) {
    const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
    const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
    const country = countries[Math.floor(Math.random() * countries.length)];
    const city = cities[country][Math.floor(Math.random() * cities[country].length)];
    const department = departments[Math.floor(Math.random() * departments.length)];
    const position = positions[Math.floor(Math.random() * positions.length)];
    const isManager = position.includes('Manager') || position.includes('Director') || 
                      position.includes('VP') || position.includes('CEO') || 
                      position.includes('CTO') || position.includes('CFO') || 
                      position.includes('Lead');
    
    const salaryRange = getSalaryRange(position);
    const salary = Math.floor(Math.random() * (salaryRange.max - salaryRange.min)) + salaryRange.min;
    
    const hireDate = randomDate(new Date(2015, 0, 1), new Date());
    const yearsOfExperience = Math.floor(Math.random() * 20) + (position.includes('Senior') ? 5 : 0);
    const age = Math.max(22, yearsOfExperience + 22 + Math.floor(Math.random() * 10));
    
    const workMode = workModes[Math.floor(Math.random() * workModes.length)];
    const contractType = contractTypes[Math.floor(Math.random() * contractTypes.length)];
    const status = statuses[Math.floor(Math.random() * statuses.length)];

    const employee: Employee = {
      id: i + 1,
      name: `${firstName} ${lastName}`,
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@company.com`,
      department,
      position,
      salary,
      hireDate,
      status,
      country,
      city,
      performance: Math.floor(Math.random() * 100),
      age,
      isManager,
      managerId: isManager ? undefined : (managers.length > 0 ? managers[Math.floor(Math.random() * managers.length)] : undefined),
      phone: generatePhone(country),
      address: `${Math.floor(Math.random() * 9999) + 1} ${['Main', 'Oak', 'Maple', 'Cedar', 'Pine'][Math.floor(Math.random() * 5)]} St`,
      skills: getRandomItems(skills, Math.floor(Math.random() * 8) + 3),
      certifications: Math.random() > 0.5 ? getRandomItems(certifications, Math.floor(Math.random() * 3) + 1) : [],
      projectCount: Math.floor(Math.random() * 20),
      overtime: Math.floor(Math.random() * 50),
      bonus: Math.floor(salary * (Math.random() * 0.3)),
      teamSize: isManager ? Math.floor(Math.random() * 15) + 3 : undefined,
      yearsOfExperience,
      education: education[Math.floor(Math.random() * education.length)],
      languages: getRandomItems(languages, Math.floor(Math.random() * 3) + 1),
      workMode,
      contractType,
      lastReviewDate: randomDate(new Date(2023, 0, 1), new Date()),
      nextReviewDate: randomDate(new Date(), new Date(2024, 11, 31)),
      rating: Math.floor(Math.random() * 5) + 1,
      vacationDays: Math.floor(Math.random() * 15) + 10,
      sickDays: Math.floor(Math.random() * 10),
      profileImage: `https://i.pravatar.cc/150?img=${i + 1}`,
      notes: Math.random() > 0.7 ? 'Outstanding performer with great leadership skills' : undefined,
    };

    if (isManager) {
      managers.push(employee.id);
    }

    employees.push(employee);
  }

  return employees;
};

// Generate different dataset sizes
export const mockEmployees = generateMockData(100);
export const mockEmployeesLarge = generateMockData(1000);
export const mockEmployeesXLarge = generateMockData(10000);

// For testing virtual scrolling
export const mockEmployeesHuge = generateMockData(100000);

// Mock OData endpoint
export const mockODataEndpoint = '/api/employees';

// Helper function to filter data (for local development)
export const filterEmployees = (
  employees: Employee[],
  filters: {
    department?: string;
    status?: string;
    country?: string;
    minSalary?: number;
    maxSalary?: number;
    search?: string;
  }
): Employee[] => {
  return employees.filter((emp) => {
    if (filters.department && emp.department !== filters.department) return false;
    if (filters.status && emp.status !== filters.status) return false;
    if (filters.country && emp.country !== filters.country) return false;
    if (filters.minSalary && emp.salary < filters.minSalary) return false;
    if (filters.maxSalary && emp.salary > filters.maxSalary) return false;
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      return (
        emp.name.toLowerCase().includes(searchLower) ||
        emp.email.toLowerCase().includes(searchLower) ||
        emp.department.toLowerCase().includes(searchLower) ||
        emp.position.toLowerCase().includes(searchLower)
      );
    }
    return true;
  });
};

// Export summary statistics
export const getEmployeeStats = (employees: Employee[]) => {
  return {
    total: employees.length,
    byDepartment: employees.reduce((acc, emp) => {
      acc[emp.department] = (acc[emp.department] || 0) + 1;
      return acc;
    }, {} as Record<string, number>),
    byStatus: employees.reduce((acc, emp) => {
      acc[emp.status] = (acc[emp.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>),
    byCountry: employees.reduce((acc, emp) => {
      acc[emp.country] = (acc[emp.country] || 0) + 1;
      return acc;
    }, {} as Record<string, number>),
    averageSalary: employees.reduce((sum, emp) => sum + emp.salary, 0) / employees.length,
    averageAge: employees.reduce((sum, emp) => sum + emp.age, 0) / employees.length,
    averagePerformance: employees.reduce((sum, emp) => sum + emp.performance, 0) / employees.length,
    totalManagers: employees.filter((emp) => emp.isManager).length,
  };
};

// Mock API delay simulation
export const mockApiDelay = (ms: number = 500): Promise<void> => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};

// Export functions for CRUD operations (mock)
export const mockApi = {
  getEmployees: async (params?: {
    skip?: number;
    take?: number;
    filter?: any;
    sort?: any;
  }): Promise<{ data: Employee[]; total: number }> => {
    await mockApiDelay();
    let data = [...mockEmployees];

    // Apply filters
    if (params?.filter) {
      data = filterEmployees(data, params.filter);
    }

    // Apply sorting
    if (params?.sort && params.sort.length > 0) {
      data.sort((a, b) => {
        for (const sort of params.sort) {
          const aVal = (a as any)[sort.field];
          const bVal = (b as any)[sort.field];
          if (aVal === bVal) continue;
          const modifier = sort.direction === 'asc' ? 1 : -1;
          return aVal > bVal ? modifier : -modifier;
        }
        return 0;
      });
    }

    const total = data.length;

    // Apply pagination
    if (params?.skip !== undefined || params?.take !== undefined) {
      const skip = params.skip || 0;
      const take = params.take || data.length;
      data = data.slice(skip, skip + take);
    }

    return { data, total };
  },

  getEmployee: async (id: number): Promise<Employee | null> => {
    await mockApiDelay();
    return mockEmployees.find((emp) => emp.id === id) || null;
  },

  createEmployee: async (employee: Omit<Employee, 'id'>): Promise<Employee> => {
    await mockApiDelay();
    const newEmployee = {
      ...employee,
      id: Math.max(...mockEmployees.map((e) => e.id)) + 1,
    };
    mockEmployees.push(newEmployee);
    return newEmployee;
  },

  updateEmployee: async (id: number, updates: Partial<Employee>): Promise<Employee | null> => {
    await mockApiDelay();
    const index = mockEmployees.findIndex((emp) => emp.id === id);
    if (index === -1) return null;
    mockEmployees[index] = { ...mockEmployees[index], ...updates };
    return mockEmployees[index];
  },

  deleteEmployee: async (id: number): Promise<boolean> => {
    await mockApiDelay();
    const index = mockEmployees.findIndex((emp) => emp.id === id);
    if (index === -1) return false;
    mockEmployees.splice(index, 1);
    return true;
  },
};