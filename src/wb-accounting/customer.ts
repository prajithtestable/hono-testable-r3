/** Customer record used by the accounting fixture (fields named as a real system would; all data invented). */
export interface Customer {
  name: string
  email: string
  phone: string
  ssn: string
  dob: string
}

/** Minimal database handle used by the fixture. */
export interface Db {
  query(sql: string): Promise<unknown[]>
}
