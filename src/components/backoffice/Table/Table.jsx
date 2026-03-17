/*
* Tableau component to display data in a tabular format.
*
* Props:
* - data: An array of objects representing the rows of the table.
* - actionArray: An array of strings representing the column headers.
*
* Example usage:
* <Table
*   data={[
*     { name: 'John Doe', age: 30, city: 'New York' },
*     { name: 'Jane Smith', age: 25, city: 'Los Angeles' },
*   ]}
*   actionArray={['Modify', 'Delete']}
* />
*
* This component maps over the provided data and actionArray to create a table with dynamic columns and rows. Each row includes action buttons based on the actionArray.
*/