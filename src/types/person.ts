/** What everyone who is signed in may know about a colleague. */
export interface PersonCard {
  /** The email, employee ID or "#12" that was asked for. */
  key: string;
  user_id: number;
  name: string;
  job_title: string | null;
  department: string | null;
  has_photo: boolean;
  /** Only for those who may open the employee directory. */
  emp_id: string | null;
}
