/**
 * Mock OData Server for Testing
 * This simulates an OData v4 endpoint with all operations
 */

import { mockEmployees } from './mockData';

export interface ODataResponse<T = any> {
  '@odata.context': string;
  '@odata.count'?: number;
  value: T[];
}

export class MockODataServer {
  private data: any[];
  private baseUrl: string;

  constructor(data: any[] = mockEmployees, baseUrl: string = 'https://api.example.com/odata/employees') {
    this.data = data;
    this.baseUrl = baseUrl;
  }

  /**
   * Parse OData query parameters from URL
   */
  private parseODataQuery(url: string): {
    $top?: number;
    $skip?: number;
    $orderby?: string;
    $filter?: string;
    $select?: string;
    $count?: boolean;
    $search?: string; // ✅ ADD search
  } {
    const urlObj = new URL(url);
    const params: any = {};

    urlObj.searchParams.forEach((value, key) => {
      switch (key) {
        case '$top':
        case '$skip':
          params[key] = parseInt(value, 10);
          break;
        case '$count':
          params[key] = value.toLowerCase() === 'true';
          break;
        default:
          params[key] = value;
      }
    });

    return params;
  }

  /**
   * Apply OData $filter
   */
    private applyFilter(data: any[], filterStr: string): any[] {
    if (!filterStr) return data;

    return data.filter(row => {
      try {
        // Handle 'in' operator for multi-select filters
        if (filterStr.includes(' or ')) {
          // Parse OR conditions (typically from multi-select)
          const orConditions = filterStr.split(' or ');
          return orConditions.some(condition => {
            return this.evaluateCondition(row, condition.trim());
          });
        }
        
        // Handle AND conditions
        if (filterStr.includes(' and ')) {
          const andConditions = filterStr.split(' and ');
          return andConditions.every(condition => {
            return this.evaluateCondition(row, condition.trim());
          });
        }
        
        // Single condition
        return this.evaluateCondition(row, filterStr);
      } catch (error) {
        console.warn('Filter evaluation error:', error);
        return true;
      }
    });
  }
  /**
   * Apply OData $orderby
   */
  private applyOrderBy(data: any[], orderbyStr: string): any[] {
    if (!orderbyStr) return data;

    const sortParts = orderbyStr.split(',').map(s => s.trim());
    
    return [...data].sort((a, b) => {
      for (const part of sortParts) {
        const [field, direction = 'asc'] = part.split(' ').map(s => s.trim());
        const aVal = a[field];
        const bVal = b[field];

        if (aVal == null && bVal == null) continue;
        if (aVal == null) return 1;
        if (bVal == null) return -1;

        let comparison = 0;
        if (typeof aVal === 'string' && typeof bVal === 'string') {
          comparison = aVal.localeCompare(bVal);
        } else if (aVal instanceof Date && bVal instanceof Date) {
          comparison = aVal.getTime() - bVal.getTime();
        } else {
          comparison = aVal > bVal ? 1 : aVal < bVal ? -1 : 0;
        }

        if (comparison !== 0) {
          return direction.toLowerCase() === 'desc' ? -comparison : comparison;
        }
      }
      return 0;
    });
  }

  /**
   * Apply OData $search (simple implementation)
   */
  private applySearch(data: any[], searchTerm: string): any[] {
    if (!searchTerm) return data;

    const lowerSearch = searchTerm.toLowerCase();
    return data.filter(row => {
      // Search across all string/number fields
      return Object.entries(row).some(([key, value]) => {
        if (value === null || value === undefined) return false;
        
        // Convert to string and search
        const strValue = String(value).toLowerCase();
        return strValue.includes(lowerSearch);
      });
    });
  }


  /**
   * Handle OData query
   */
    public handleQuery(url: string): ODataResponse {
    const params = this.parseODataQuery(url);
    let result = [...this.data];
    
    console.log('🔍 OData Query Params:', params);

    // ✅ ORDER OF OPERATIONS (Important!):
    // 1. Search (if present)
    // 2. Filter (if present) 
    // 3. Sort (happens on ALL matching records)
    // 4. Count total (before pagination)
    // 5. Pagination (skip/top)

    // Step 1: Apply $search
    if (params.$search) {
      result = this.applySearch(result, params.$search);
      console.log(`🔍 After search: ${result.length} records`);
    }

    // Step 2: Apply $filter
    if (params.$filter) {
      result = this.applyFilter(result, params.$filter);
      console.log(`🔍 After filter: ${result.length} records`);
    }

    // Step 3: Apply $orderby (on ALL filtered records, before pagination)
    if (params.$orderby) {
      result = this.applyOrderBy(result, params.$orderby);
      console.log(`🔍 Sorted ${result.length} records by: ${params.$orderby}`);
    }

    // Step 4: Store total count (after filter/search, before pagination)
    const total = result.length;

    // Step 5: Apply pagination (LAST!)
    if (params.$skip !== undefined) {
      result = result.slice(params.$skip);
    }
    if (params.$top !== undefined) {
      result = result.slice(0, params.$top);
    }

    console.log(`🔍 Final result: ${result.length} of ${total} total records`);

    // Apply $select (project specific fields)
    if (params.$select) {
      const fields = params.$select.split(',').map(f => f.trim());
      result = result.map(row => {
        const projected: any = {};
        fields.forEach(field => {
          projected[field] = row[field];
        });
        return projected;
      });
    }

    // Build OData response
    const response: ODataResponse = {
      '@odata.context': `${this.baseUrl}/$metadata#Employees`,
      value: result,
    };

    // Include count if requested
    if (params.$count) {
      response['@odata.count'] = total;
    }

    return response;
  }
  /**
   * Intercept fetch requests (for browser testing)
   */
  public setupInterceptor() {
    const originalFetch = window.fetch;
    const self = this;

    window.fetch = async function (input: RequestInfo | URL, init?: RequestInit) {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;

      // Check if this is a request to our mock OData endpoint
      if (url.startsWith(self.baseUrl)) {
        console.log('🔷 Mock OData Request:', url);

        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 300));

        const response = self.handleQuery(url);
        console.log('🔷 Mock OData Response:', response);

        return new Response(JSON.stringify(response), {
          status: 200,
          headers: {
            'Content-Type': 'application/json',
            'OData-Version': '4.0',
          },
        });
      }

      // Pass through to original fetch for other requests
      return originalFetch(input, init);
    };

    console.log('✅ Mock OData Server interceptor installed');
  }

  /**
   * Remove the interceptor
   */
  public removeInterceptor() {
    // Note: This is a simple implementation
    // In production, you'd need to store and restore the original fetch
    console.log('⚠️ To properly remove interceptor, reload the page');
  }

  /**
   * ✅ NEW: Evaluate a single filter condition
   */
  private evaluateCondition(row: any, condition: string): boolean {
    // Handle 'eq' operator
    if (condition.includes(' eq ')) {
      const [field, valueStr] = condition.split(' eq ').map(s => s.trim());
      
      // Handle null values
      if (valueStr === 'null') {
        return row[field] === null || row[field] === undefined || row[field] === '';
      }
      
      // Handle string values (remove quotes)
      const value = valueStr.replace(/^'|'$/g, '');
      
      // Compare values
      const rowValue = row[field];
      if (rowValue === null || rowValue === undefined) {
        return value === '' || value === 'null';
      }
      
      return String(rowValue) === value;
    }

    // Handle contains function
    if (condition.includes('contains(')) {
      const match = condition.match(/containsKATEX_INLINE_OPEN([^,]+),\s*'([^']+)'KATEX_INLINE_CLOSE/);
      if (match) {
        const [, fieldExpr, searchValue] = match;
        const field = fieldExpr.replace('tolower(', '').replace(')', '');
        const rowValue = row[field];
        
        if (!rowValue) return false;
        
        return String(rowValue).toLowerCase().includes(searchValue.toLowerCase());
      }
    }

    // Handle other operators...
    return true;
  }

  
}

// Export singleton instance
export const mockODataServer = new MockODataServer();