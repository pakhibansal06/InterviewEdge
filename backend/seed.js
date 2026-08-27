import dotenv from "dotenv";
import { connectDB } from "./config/db.js";
import mongoose from "mongoose";
import Question from "./models/Question.js";
import User from "./models/User.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

/* ==========================================================================
   1. LEETCODE TOP SQL 50 FULL COMPREHENSIVE STUDY PLAN (ALL 50 PROBLEMS)
   ========================================================================== */
const leetcodeTopSql50 = [
  // ── SELECT ──
  {
    title: "Recyclable and Low Fat Products (LeetCode 1757)",
    topic: "SQL", category: "Select", difficulty: "Easy",
    description: "Find the ids of products that are both low fat and recyclable.\n\nTask:\nWrite an SQL query to select `product_id` where low_fats is 'Y' and recyclable is 'Y'.\n\nReturn:\nReturn the result table in any order.",
    schema: "Products\n+-------------+---------+\n| Column Name | Type    |\n+-------------+---------+\n| product_id  | int     |\n| low_fats    | enum    |\n| recyclable  | enum    |\n+-------------+---------+",
    expectedQueryResult: "product_id\n----------\n1\n3"
  },
  {
    title: "Find Customer Referee (LeetCode 584)",
    topic: "SQL", category: "Select", difficulty: "Easy",
    description: "Find the names of the customers that are not referred by the customer with id = 2.\n\nTask:\nWrite an SQL query to select `name` from Customer where `referee_id` != 2 or `referee_id` IS NULL.\n\nReturn:\nReturn the result table in any order.",
    schema: "Customer\n+-------------+---------+\n| Column Name | Type    |\n+-------------+---------+\n| id          | int     |\n| name        | varchar |\n| referee_id  | int     |\n+-------------+---------+",
    expectedQueryResult: "name\n----\nWill\nJane\nBill\nZack"
  },
  {
    title: "Big Countries (LeetCode 595)",
    topic: "SQL", category: "Select", difficulty: "Easy",
    description: "A country is big if it has an area of at least 3 million sq km or a population of at least 25 million.\n\nTask:\nWrite an SQL query to report the name, population, and area of the big countries.",
    schema: "World\n+-------------+---------+\n| Column Name | Type    |\n+-------------+---------+\n| name        | varchar |\n| continent   | varchar |\n| area        | int     |\n| population  | int     |\n| gdp         | bigint  |\n+-------------+---------+",
    expectedQueryResult: "name        | population | area\n------------|------------|---------\nAfghanistan | 25500100   | 652230\nAlgeria     | 37100000   | 2381741"
  },
  {
    title: "Article Views I (LeetCode 1148)",
    topic: "SQL", category: "Select", difficulty: "Easy",
    description: "Find all the authors that viewed at least one of their own articles.\n\nTask:\nWrite an SQL query to select distinct `author_id` as `id` where `author_id` = `viewer_id`.\n\nReturn:\nReturn the result table sorted by `id` in ascending order.",
    schema: "Views\n+---------------+---------+\n| Column Name   | Type    |\n+---------------+---------+\n| article_id    | int     |\n| author_id     | int     |\n| viewer_id     | int     |\n| view_date     | date    |\n+---------------+---------+",
    expectedQueryResult: "id\n--\n4\n7"
  },
  {
    title: "Invalid Tweets (LeetCode 1683)",
    topic: "SQL", category: "Select", difficulty: "Easy",
    description: "Find the ids of the tweets that have a content length strictly greater than 15 characters.\n\nTask:\nWrite an SQL query to select `tweet_id` where LENGTH(content) > 15.",
    schema: "Tweets\n+-------------+---------+\n| Column Name | Type    |\n+-------------+---------+\n| tweet_id    | int     |\n| content     | varchar |\n+-------------+---------+",
    expectedQueryResult: "tweet_id\n--------\n2"
  },

  // ── BASIC JOINS ──
  {
    title: "Replace Employee ID With The Unique Identifier (LeetCode 1378)",
    topic: "SQL", category: "Basic Joins", difficulty: "Easy",
    description: "Show the unique ID of each user. If a user does not have a unique ID replace it with null.\n\nTask:\nWrite an SQL query to join `Employees` and `EmployeeUNI` on `id`.",
    schema: "Employees\n+-------------+---------+\n| id          | int     |\n| name        | varchar |\n+-------------+---------+\nEmployeeUNI\n+-------------+---------+\n| id          | int     |\n| unique_id   | int     |\n+-------------+---------+",
    expectedQueryResult: "unique_id | name\n----------|------\nnull      | Alice\nnull      | Bob\n2         | Meir\n3         | Winston"
  },
  {
    title: "Product Sales Analysis I (LeetCode 1068)",
    topic: "SQL", category: "Basic Joins", difficulty: "Easy",
    description: "Find the product name, year, and price for each sales record.\n\nTask:\nWrite an SQL query to report `product_name`, `year`, and `price` from `Sales` joined with `Product`.",
    schema: "Sales (sale_id, product_id, year, quantity, price)\nProduct (product_id, product_name)",
    expectedQueryResult: "product_name | year | price\n-------------|------|------\nNokia        | 2008 | 5000\nNokia        | 2009 | 5000\nApple        | 2011 | 9000"
  },
  {
    title: "Customer Who Visited but Did Not Make Transactions (LeetCode 1581)",
    topic: "SQL", category: "Basic Joins", difficulty: "Easy",
    description: "Find the IDs of the users who visited without making any transactions and the count of such visits.\n\nTask:\nSelect `customer_id` and `COUNT(visit_id) AS count_no_trans` using LEFT JOIN where `transaction_id` IS NULL.",
    schema: "Visits (visit_id, customer_id)\nTransactions (transaction_id, visit_id, amount)",
    expectedQueryResult: "customer_id | count_no_trans\n------------|---------------\n54          | 1\n30          | 1\n96          | 1"
  },
  {
    title: "Rising Temperature (LeetCode 197)",
    topic: "SQL", category: "Basic Joins", difficulty: "Easy",
    description: "Find all dates' Id with higher temperatures compared to its previous dates (yesterday).\n\nTask:\nJoin `Weather` with itself on `w1.recordDate = w2.recordDate + INTERVAL 1 DAY` where `w1.temperature > w2.temperature`.",
    schema: "Weather (id, recordDate, temperature)",
    expectedQueryResult: "id\n--\n2\n4"
  },
  {
    title: "Average Time of Process per Machine (LeetCode 1661)",
    topic: "SQL", category: "Basic Joins", difficulty: "Medium",
    description: "Calculate the average time each machine takes to complete a process.\n\nTask:\nCalculate `ROUND(AVG(end.timestamp - start.timestamp), 3)` grouped by `machine_id`.",
    schema: "Activity (machine_id, process_id, activity_type, timestamp)",
    expectedQueryResult: "machine_id | processing_time\n-----------|----------------\n0          | 0.894\n1          | 0.995\n2          | 1.456"
  },
  {
    title: "Employee Bonus (LeetCode 577)",
    topic: "SQL", category: "Basic Joins", difficulty: "Easy",
    description: "Report the name and bonus amount of each employee with a bonus less than 1000 or no bonus.\n\nTask:\nSelect `name` and `bonus` from `Employee` LEFT JOIN `Bonus` where bonus < 1000 OR bonus IS NULL.",
    schema: "Employee (empId, name, supervisor, salary)\nBonus (empId, bonus)",
    expectedQueryResult: "name   | bonus\n-------|------\nJohn   | null\nDan    | 500\nThomas | null"
  },
  {
    title: "Students and Examinations (LeetCode 1280)",
    topic: "SQL", category: "Basic Joins", difficulty: "Easy",
    description: "Find the number of times each student attended each exam.\n\nTask:\nCross join `Students` and `Subjects`, left join `Examinations`, group by student and subject.",
    schema: "Students (student_id, student_name)\nSubjects (subject_name)\nExaminations (student_id, subject_name)",
    expectedQueryResult: "student_id | student_name | subject_name | attended_exams\n-----------|--------------|--------------|---------------\n1          | Alice        | Math         | 3\n1          | Alice        | Physics      | 2"
  },
  {
    title: "Managers with at Least 5 Direct Reports (LeetCode 570)",
    topic: "SQL", category: "Basic Joins", difficulty: "Medium",
    description: "Find the managers who have at least 5 direct reporting employees.\n\nTask:\nWrite an SQL query to group by `managerId` HAVING COUNT(*) >= 5 and join back to `Employee` for manager name.",
    schema: "Employee (id, name, department, managerId)",
    expectedQueryResult: "name\n----\nJohn"
  },
  {
    title: "Confirmation Rate (LeetCode 1934)",
    topic: "SQL", category: "Basic Joins", difficulty: "Medium",
    description: "Find the confirmation rate of each user (ratio of 'confirmed' messages divided by total requested messages, rounded to 2 decimal places).\n\nTask:\nCalculate `ROUND(AVG(IF(action='confirmed',1,0)), 2)` for each user.",
    schema: "Signups (user_id, time_stamp)\nConfirmations (user_id, time_stamp, action)",
    expectedQueryResult: "user_id | confirmation_rate\n--------|------------------\n6       | 0.00\n3       | 0.50\n7       | 1.00"
  },

  // ── AGGREGATE FUNCTIONS ──
  {
    title: "Not Boring Movies (LeetCode 620)",
    topic: "SQL", category: "Aggregate Functions", difficulty: "Easy",
    description: "Report the movies with an odd-numbered ID and a description that is not 'boring'.\n\nTask:\nSelect all columns from `Cinema` where `id % 2 != 0` AND `description != 'boring'` ORDER BY `rating` DESC.",
    schema: "Cinema (id, movie, description, rating)",
    expectedQueryResult: "id | movie      | description | rating\n---|------------|-------------|-------\n5  | Irish      | Realism     | 9.1\n1  | War        | great 3D    | 8.9"
  },
  {
    title: "Average Selling Price (LeetCode 1251)",
    topic: "SQL", category: "Aggregate Functions", difficulty: "Easy",
    description: "Find the average selling price for each product (Total Price of Items Sold / Total Units Sold).\n\nTask:\nJOIN `Prices` and `UnitsSold` on date range, calculate `ROUND(SUM(price * units) / SUM(units), 2)`.",
    schema: "Prices (product_id, start_date, end_date, price)\nUnitsSold (product_id, purchase_date, units)",
    expectedQueryResult: "product_id | average_price\n-----------|--------------\n1          | 6.96\n2          | 16.96"
  },
  {
    title: "Project Employees I (LeetCode 1075)",
    topic: "SQL", category: "Aggregate Functions", difficulty: "Easy",
    description: "Report the average experience years of all the employees for each project, rounded to 2 digits.\n\nTask:\nJoin `Project` and `Employee`, group by `project_id`, calculate `ROUND(AVG(experience_years), 2)`.",
    schema: "Project (project_id, employee_id)\nEmployee (employee_id, name, experience_years)",
    expectedQueryResult: "project_id | average_years\n-----------|--------------\n1          | 2.00\n2          | 3.33"
  },
  {
    title: "Percentage of Users Attended a Contest (LeetCode 1633)",
    topic: "SQL", category: "Aggregate Functions", difficulty: "Easy",
    description: "Find the percentage of users registered in each contest rounded to 2 decimal places.\n\nTask:\nCalculate `ROUND(COUNT(DISTINCT user_id) * 100.0 / (SELECT COUNT(*) FROM Users), 2)` ORDER BY percentage DESC, contest_id ASC.",
    schema: "Users (user_id, user_name)\nRegister (contest_id, user_id)",
    expectedQueryResult: "contest_id | percentage\n-----------|-----------\n208        | 100.00\n209        | 100.00\n210        | 66.67"
  },
  {
    title: "Queries Quality and Percentage (LeetCode 1211)",
    topic: "SQL", category: "Aggregate Functions", difficulty: "Easy",
    description: "Calculate query quality (avg of rating/position) and poor query percentage (ratio of queries with rating < 3).\n\nTask:\nGroup by `query_name`, calculate `ROUND(AVG(rating / position), 2)` and `ROUND(AVG(IF(rating < 3, 1, 0)) * 100, 2)`.",
    schema: "Queries (query_name, result, position, rating)",
    expectedQueryResult: "query_name | quality | poor_query_percentage\n-----------|---------|----------------------\nDog        | 2.50    | 33.33\nCat        | 0.66    | 66.67"
  },
  {
    title: "Monthly Transactions I (LeetCode 1193)",
    topic: "SQL", category: "Aggregate Functions", difficulty: "Medium",
    description: "Find for each month and country, the number of transactions, total amount, approved transaction count, and approved amount.\n\nTask:\nGroup by `DATE_FORMAT(trans_date, '%Y-%m')` and `country`.",
    schema: "Transactions (id, country, state, amount, trans_date)",
    expectedQueryResult: "month   | country | trans_count | approved_count | trans_total_amount | approved_total_amount\n--------|---------|-------------|----------------|--------------------|----------------------\n2018-12 | US      | 2           | 1              | 3000               | 1000"
  },
  {
    title: "Immediate Food Delivery II (LeetCode 1174)",
    topic: "SQL", category: "Aggregate Functions", difficulty: "Medium",
    description: "If the customer's preferred delivery date is the same as the order date, then the order is called immediate; otherwise, scheduled.\n\nTask:\nFind the percentage of immediate orders in the first orders of all customers, rounded to 2 decimal places.",
    schema: "Delivery (delivery_id, customer_id, order_date, customer_pref_delivery_date)",
    expectedQueryResult: "immediate_percentage\n--------------------\n50.00"
  },
  {
    title: "Game Play Analysis IV (LeetCode 550)",
    topic: "SQL", category: "Aggregate Functions", difficulty: "Medium",
    description: "Write a query to report the fraction of players that logged in again on the day after the day they first logged in, rounded to 2 decimal places.\n\nTask:\nFind first login date per player, check if player logged in on `first_login + 1 day`, divide by total distinct players.",
    schema: "Activity (player_id, device_id, event_date, games_played)",
    expectedQueryResult: "fraction\n--------\n0.33"
  },

  // ── SORTING AND GROUPING ──
  {
    title: "Number of Unique Subjects Taught by Each Teacher (LeetCode 2356)",
    topic: "SQL", category: "Sorting and Grouping", difficulty: "Easy",
    description: "Calculate the number of unique subjects each teacher teaches in the university.\n\nTask:\nSelect `teacher_id` and `COUNT(DISTINCT subject_id) AS cnt` grouped by `teacher_id`.",
    schema: "Teacher (teacher_id, subject_id, dept_id)",
    expectedQueryResult: "teacher_id | cnt\n-----------|----\n1          | 2\n2          | 4"
  },
  {
    title: "User Activity for the Past 30 Days I (LeetCode 1141)",
    topic: "SQL", category: "Sorting and Grouping", difficulty: "Easy",
    description: "Find the daily active user count for a period of 30 days ending 2019-07-27 inclusively.\n\nTask:\nSelect `activity_date AS day`, `COUNT(DISTINCT user_id) AS active_users` where `activity_date` is between `2019-06-28` and `2019-07-27` GROUP BY `activity_date`.",
    schema: "Activity (user_id, session_id, activity_date, activity_type)",
    expectedQueryResult: "day        | active_users\n-----------|-------------\n2019-07-20 | 2\n2019-07-21 | 2"
  },
  {
    title: "Product Sales Analysis III (LeetCode 1070)",
    topic: "SQL", category: "Sorting and Grouping", difficulty: "Medium",
    description: "Select the product id, first year, quantity, and price for the first year of every product sold.\n\nTask:\nFind `(product_id, year)` matching `MIN(year)` per product, report product_id, first_year, quantity, price.",
    schema: "Sales (sale_id, product_id, year, quantity, price)",
    expectedQueryResult: "product_id | first_year | quantity | price\n-----------|------------|----------|------\n100        | 2008       | 10       | 5000\n200        | 2011       | 15       | 9000"
  },
  {
    title: "Classes More Than 5 Students (LeetCode 596)",
    topic: "SQL", category: "Sorting and Grouping", difficulty: "Easy",
    description: "Find all the classes that have at least 5 students.\n\nTask:\nSelect `class` from `Courses` GROUP BY `class` HAVING `COUNT(student) >= 5`.",
    schema: "Courses (student, class)",
    expectedQueryResult: "class\n-----\nMath"
  },
  {
    title: "Find Followers Count (LeetCode 1729)",
    topic: "SQL", category: "Sorting and Grouping", difficulty: "Easy",
    description: "Write a solution that will, for each user, return the number of followers.\n\nTask:\nSelect `user_id`, `COUNT(follower_id) AS followers_count` GROUP BY `user_id` ORDER BY `user_id` ASC.",
    schema: "Followers (user_id, follower_id)",
    expectedQueryResult: "user_id | followers_count\n--------|----------------\n0       | 1\n1       | 1\n2       | 2"
  },
  {
    title: "Biggest Single Number (LeetCode 619)",
    topic: "SQL", category: "Sorting and Grouping", difficulty: "Easy",
    description: "A single number is a number that appeared only once in the MyNumbers table. Find the largest single number.\n\nTask:\nSelect MAX(num) from a subquery grouping by num having count(*) = 1.",
    schema: "MyNumbers (num)",
    expectedQueryResult: "num\n---\n6"
  },
  {
    title: "Customers Who Bought All Products (LeetCode 1045)",
    topic: "SQL", category: "Sorting and Grouping", difficulty: "Medium",
    description: "Write a solution to report the customer ids from the Customer table that bought all the products in the Product table.\n\nTask:\nGROUP BY `customer_id` HAVING `COUNT(DISTINCT product_key) = (SELECT COUNT(*) FROM Product)`.",
    schema: "Customer (customer_id, product_key)\nProduct (product_key)",
    expectedQueryResult: "customer_id\n-----------\n1\n3"
  },

  // ── ADVANCED SELECT AND JOINS ──
  {
    title: "The Number of Employees Which Report to Each Employee (LeetCode 1731)",
    topic: "SQL", category: "Advanced Select and Joins", difficulty: "Easy",
    description: "Report the ids and the names of all managers, the number of employees who report directly to them, and the average age of the reports rounded to the nearest integer.\n\nTask:\nSELF JOIN `Employees` as manager and report, GROUP BY manager.employee_id ORDER BY employee_id.",
    schema: "Employees (employee_id, name, reports_to, age)",
    expectedQueryResult: "employee_id | name  | reports_count | average_age\n------------|-------|---------------|------------\n9           | Hercy | 2             | 39"
  },
  {
    title: "Primary Department for Each Employee (LeetCode 1789)",
    topic: "SQL", category: "Advanced Select and Joins", difficulty: "Easy",
    description: "Report the primary department for each employee. Employees can belong to multiple departments, but only one is marked primary ('Y'). If an employee belongs to only 1 department, report that department.\n\nTask:\nSelect where `primary_flag = 'Y'` OR `employee_id` IN (employees with count = 1).",
    schema: "Employee (employee_id, department_id, primary_flag)",
    expectedQueryResult: "employee_id | department_id\n------------|--------------\n1           | 1\n2           | 1\n3           | 3"
  },
  {
    title: "Triangle Judgement (LeetCode 610)",
    topic: "SQL", category: "Advanced Select and Joins", difficulty: "Easy",
    description: "Report for every three line segments whether they can form a triangle (sum of any two sides strictly greater than the third).\n\nTask:\nUse `IF(x+y>z AND x+z>y AND y+z>x, 'Yes', 'No') AS triangle`.",
    schema: "Triangle (x, y, z)",
    expectedQueryResult: "x  | y  | z  | triangle\n---|----|----|---------\n13 | 15 | 30 | No\n10 | 20 | 15 | Yes"
  },
  {
    title: "Consecutive Numbers (LeetCode 180)",
    topic: "SQL", category: "Advanced Select and Joins", difficulty: "Medium",
    description: "Find all numbers that appear at least three times consecutively.\n\nTask:\nJOIN `Logs` table 3 times on `l1.id = l2.id - 1 AND l2.id = l3.id - 1` where `l1.num = l2.num AND l2.num = l3.num`.",
    schema: "Logs (id, num)",
    expectedQueryResult: "ConsecutiveNums\n---------------\n1"
  },
  {
    title: "Product Price at a Given Date (LeetCode 1164)",
    topic: "SQL", category: "Advanced Select and Joins", difficulty: "Medium",
    description: "Find the prices of all products on 2019-08-16. Assume the price of all products before any change is 10.\n\nTask:\nFind last price update <= 2019-08-16, UNION with default price 10 for products with no updates <= 2019-08-16.",
    schema: "Products (product_id, new_price, change_date)",
    expectedQueryResult: "product_id | price\n-----------|------\n2          | 50\n1          | 35\n3          | 10"
  },
  {
    title: "Last Person to Fit in the Bus (LeetCode 1204)",
    topic: "SQL", category: "Advanced Select and Joins", difficulty: "Medium",
    description: "Find the `person_name` of the last person that will fit on the bus without exceeding the weight limit of 1000 kg.\n\nTask:\nCalculate running total weight using window function `SUM(weight) OVER (ORDER BY turn)`, filter `WHERE total_weight <= 1000 ORDER BY turn DESC LIMIT 1`.",
    schema: "Queue (person_id, person_name, weight, turn)",
    expectedQueryResult: "person_name\n-----------\nJohnathan"
  },
  {
    title: "Count Salary Categories (LeetCode 1907)",
    topic: "SQL", category: "Advanced Select and Joins", difficulty: "Medium",
    description: "Calculate the number of bank accounts for each salary category: 'Low Salary' (< 20000), 'Average Salary' (20000 to 50000), and 'High Salary' (> 50000).\n\nTask:\nUNION 3 queries counting each category to ensure all 3 category rows are present even if count is 0.",
    schema: "Accounts (account_id, income)",
    expectedQueryResult: "category       | accounts_count\n---------------|---------------\nLow Salary     | 1\nAverage Salary | 0\nHigh Salary    | 3"
  },

  // ── SUBQUERIES ──
  {
    title: "Employees Whose Manager Left the Company (LeetCode 1978)",
    topic: "SQL", category: "Subqueries", difficulty: "Easy",
    description: "Find the IDs of the employees whose salary is strictly less than $30000 and whose manager left the company.\n\nTask:\nSelect `employee_id` where `salary < 30000` AND `manager_id IS NOT NULL` AND `manager_id NOT IN (SELECT employee_id FROM Employees)` ORDER BY `employee_id`.",
    schema: "Employees (employee_id, name, manager_id, salary)",
    expectedQueryResult: "employee_id\n-----------\n11"
  },
  {
    title: "Exchange Seats (LeetCode 626)",
    topic: "SQL", category: "Subqueries", difficulty: "Medium",
    description: "Write a solution to swap the seat id of every two consecutive students. If the number of students is odd, the id of the last student is not swapped.\n\nTask:\nUse `CASE WHEN id % 2 = 1 AND id = max_id THEN id WHEN id % 2 = 1 THEN id + 1 ELSE id - 1 END` ORDER BY id.",
    schema: "Seat (id, student)",
    expectedQueryResult: "id | student\n---|--------\n1  | Doris\n2  | Abbot\n3  | Green\n4  | Emerson"
  },
  {
    title: "Movie Rating (LeetCode 1341)",
    topic: "SQL", category: "Subqueries", difficulty: "Medium",
    description: "Find the name of the user who has rated the greatest number of movies (lexicographically smaller on tie). Also find the movie name with the highest average rating in Feb 2020.\n\nTask:\nUNION ALL two subqueries with LIMIT 1.",
    schema: "Movies (movie_id, title)\nUsers (user_id, name)\nMovieRating (movie_id, user_id, rating, created_at)",
    expectedQueryResult: "results\n-------\nDaniel\nFrozen 2"
  },
  {
    title: "Restaurant Growth (LeetCode 1321)",
    topic: "SQL", category: "Subqueries", difficulty: "Medium",
    description: "Compute the moving average of how much the customer paid in a 7-day window (current day + 6 preceding days).\n\nTask:\nGroup by date, use 7-day window function `SUM(amount) OVER (ORDER BY visited_on ROWS 6 PRECEDING)`.",
    schema: "Customer (customer_id, name, visited_on, amount)",
    expectedQueryResult: "visited_on | amount | average_amount\n-----------|--------|---------------\n2019-01-07 | 860    | 122.86"
  },
  {
    title: "Friend Requests II: Who Has the Most Friends (LeetCode 602)",
    topic: "SQL", category: "Subqueries", difficulty: "Medium",
    description: "Find the people who have the most friends and the most friends number.\n\nTask:\nCombine `requester_id` and `accepter_id` using UNION ALL, GROUP BY id, ORDER BY COUNT(*) DESC LIMIT 1.",
    schema: "RequestAccepted (requester_id, accepter_id, accept_date)",
    expectedQueryResult: "id | num\n---|----\n3  | 3"
  },
  {
    title: "Investments in 2016 (LeetCode 585)",
    topic: "SQL", category: "Subqueries", difficulty: "Medium",
    description: "Report the sum of all total investment values in 2016 `tiv_2016` for policyholders who have same `tiv_2015` as one or more policyholders, and located in a unique city (lat, lon).\n\nTask:\nFilter `tiv_2015 IN (duplicates)` AND `(lat, lon) IN (uniques)`, SUM(tiv_2016).",
    schema: "Insurance (pid, tiv_2015, tiv_2016, lat, lon)",
    expectedQueryResult: "tiv_2016\n--------\n45.00"
  },
  {
    title: "Department Top Three Salaries (LeetCode 185)",
    topic: "SQL", category: "Subqueries", difficulty: "Hard",
    description: "A high earner in a department is an employee who has a salary in the top three unique salaries for that department.\n\nTask:\nUse `DENSE_RANK() OVER (PARTITION BY departmentId ORDER BY salary DESC)` <= 3.",
    schema: "Employee (id, name, salary, departmentId)\nDepartment (id, name)",
    expectedQueryResult: "Department | Employee | Salary\n-----------|----------|-------\nIT         | Max      | 90000\nIT         | Randy    | 85000\nIT         | Will     | 70000"
  },

  // ── ADVANCED STRING FUNCTIONS & REGEX ──
  {
    title: "Fix Names in a Table (LeetCode 1667)",
    topic: "SQL", category: "Advanced String Functions", difficulty: "Easy",
    description: "Fix the names so that only the first character is uppercase and the rest are lowercase.\n\nTask:\nSelect `user_id`, `CONCAT(UPPER(SUBSTR(name, 1, 1)), LOWER(SUBSTR(name, 2))) AS name` ORDER BY `user_id`.",
    schema: "Users (user_id, name)",
    expectedQueryResult: "user_id | name\n--------|------\n1       | Alice\n2       | Bob"
  },
  {
    title: "Patients With a Condition (LeetCode 1527)",
    topic: "SQL", category: "Advanced String Functions", difficulty: "Easy",
    description: "Find the patient_id, patient_name, and conditions of the patients who have Type I Diabetes ('DIAB1' prefix).\n\nTask:\nSelect where `conditions LIKE 'DIAB1%' OR conditions LIKE '% DIAB1%'`.",
    schema: "Patients (patient_id, patient_name, conditions)",
    expectedQueryResult: "patient_id | patient_name | conditions\n-----------|--------------|-----------\n3          | Bob          | DIAB100 MYOP\n4          | George       | ACNE DIAB100"
  },
  {
    title: "Delete Duplicate Emails (LeetCode 196)",
    topic: "SQL", category: "Advanced String Functions", difficulty: "Easy",
    description: "Delete all duplicate emails, keeping only one unique email with the smallest id.\n\nTask:\n`DELETE p1 FROM Person p1, Person p2 WHERE p1.email = p2.email AND p1.id > p2.id`.",
    schema: "Person (id, email)",
    expectedQueryResult: "id | email\n---|------------------\n1  | john@example.com\n2  | bob@example.com"
  },
  {
    title: "Second Highest Salary (LeetCode 176)",
    topic: "SQL", category: "Advanced String Functions", difficulty: "Medium",
    description: "Find the second highest distinct salary from the Employee table. If there is no second highest salary, return null.\n\nTask:\n`SELECT MAX(salary) AS SecondHighestSalary FROM Employee WHERE salary < (SELECT MAX(salary) FROM Employee)`.",
    schema: "Employee (id, salary)",
    expectedQueryResult: "SecondHighestSalary\n-------------------\n200"
  },
  {
    title: "Group Sold Products By The Date (LeetCode 1484)",
    topic: "SQL", category: "Advanced String Functions", difficulty: "Easy",
    description: "Find for each date the number of different products sold and their names sorted lexicographically.\n\nTask:\nGROUP BY `sell_date`, calculate `COUNT(DISTINCT product) AS num_sold`, `GROUP_CONCAT(DISTINCT product ORDER BY product SEPARATOR ',') AS products`.",
    schema: "Activities (sell_date, product)",
    expectedQueryResult: "sell_date  | num_sold | products\n-----------|----------|-------------------\n2020-05-30 | 3        | Headphone,Mask,T-Shirt\n2020-05-31 | 2        | Bible,Basketball"
  },
  {
    title: "List the Products Ordered in a Period (LeetCode 1328)",
    topic: "SQL", category: "Advanced String Functions", difficulty: "Easy",
    description: "Get the names of products that have at least 100 units ordered in February 2020 and their total amount.\n\nTask:\nJOIN `Products` and `Orders` in Feb 2020, GROUP BY `product_id` HAVING `SUM(unit) >= 100`.",
    schema: "Products (product_id, product_name, product_category)\nOrders (product_id, order_date, unit)",
    expectedQueryResult: "product_name          | unit\n----------------------|-----\nLeetCode Solutions    | 130\nLeetCode Kit          | 100"
  },
  {
    title: "Find Users With Valid E-Mails (LeetCode 1517)",
    topic: "SQL", category: "Advanced String Functions", difficulty: "Easy",
    description: "Find the users who have valid emails. A valid email has a prefix name that can contain letters, digits, underscore '_', period '.', and/or dash '-', and must end with '@leetcode.com'.\n\nTask:\nFilter using regex `REGEXP '^[A-Za-z][A-Za-z0-9_.-]*@leetcode[.]com$'`.",
    schema: "Users (user_id, name, mail)",
    expectedQueryResult: "user_id | name    | mail\n--------|---------|---------------------\n1       | Winston | winston@leetcode.com\n3       | Annabelle| open-@leetcode.com"
  }
];

/* ==========================================================================
   2. DSA THEORY SUBJECTIVE QUESTIONS
   ========================================================================== */
const dsaTheoryQuestions = [
  {
    title: "Time and Space Complexity Analysis (Big-O Notation)",
    topic: "DSA Theory", category: "Algorithms", difficulty: "Easy",
    description: "What is Big-O notation? Compare Big-O, Big-Omega, and Big-Theta notations with examples.",
    answer: "### Complexity Notations:\n*   **Big-O ($O$):** Represents the **worst-case** upper bound on execution time or space as input size $N$ grows.\n*   **Big-Omega ($\\Omega$):** Represents the **best-case** lower bound.\n*   **Big-Theta ($\\Theta$):** Represents the **tight bound** (exact growth rate when upper and lower bounds match).\n\n### Examples:\n- Linear Search: $O(N)$ worst case, $\\Omega(1)$ best case.\n- Merge Sort: $\\Theta(N \\log N)$ worst, best, and average cases."
  },
  {
    title: "Master Theorem for Divide-and-Conquer Recurrences",
    topic: "DSA Theory", category: "Algorithms", difficulty: "Hard",
    description: "Explain the Master Theorem for solving divide-and-conquer recurrence relations of the form $T(N) = aT(N/b) + f(N)$.",
    answer: "Master Theorem applies to recurrences $T(N) = aT(N/b) + \\Theta(N^k \\log^p N)$ where $a \\ge 1, b > 1$:\n\n1. If $\\log_b a > k$, then $T(N) = \\Theta(N^{\\log_b a})$.\n2. If $\\log_b a = k$:\n   - If $p > -1$, $T(N) = \\Theta(N^k \\log^{p+1} N)$.\n   - If $p = -1$, $T(N) = \\Theta(N^k \\log \\log N)$.\n3. If $\\log_b a < k$, then $T(N) = \\Theta(N^k \\log^p N)$.\n\n### Example:\nMerge Sort: $T(N) = 2T(N/2) + O(N) \\rightarrow a=2, b=2, k=1, p=0 \\implies \\log_2 2 = 1 = k \\implies T(N) = \\Theta(N \\log N)$."
  },
  {
    title: "Amortized Time Complexity",
    topic: "DSA Theory", category: "Algorithms", difficulty: "Medium",
    description: "What is Amortized Analysis? Explain using Dynamic Arrays (ArrayList / std::vector).",
    answer: "Amortized Analysis evaluates the average time per operation over a sequence of operations, guaranteeing a low cost even if an occasional single operation is expensive.\n\n### Dynamic Array Example:\nAppending an element usually takes $O(1)$. When full, array capacity doubles (takes $O(N)$ to copy $N$ elements).\nSince doubling happens only at powers of 2 (after 1, 2, 4, 8, 16 appends), total cost for $N$ pushes is $1 + 2 + 4 + ... + N \\approx 2N$.\nAverage cost per append = $2N / N = O(1)$ amortized time."
  },
  {
    title: "Hash Table Collisions: Chaining vs Open Addressing",
    topic: "DSA Theory", category: "Data Structures", difficulty: "Medium",
    description: "Explain how Hash Tables handle collisions. Compare Separate Chaining and Open Addressing.",
    answer: "*   **Separate Chaining:** Each bucket in the hash table points to a linked list (or red-black tree) of entries with the same hash key. Simple to implement, unlimited load factor, but extra pointer memory overhead.\n*   **Open Addressing:** All elements are stored in the array itself. When collision occurs, probe next slot using Linear Probing ($i+1$), Quadratic Probing ($i^2$), or Double Hashing ($h_1 + i \\cdot h_2$). No pointer memory overhead, but suffers from clustering."
  },
  {
    title: "Tree Traversals: DFS vs BFS",
    topic: "DSA Theory", category: "Trees", difficulty: "Easy",
    description: "Explain Pre-order, In-order, Post-order (DFS), and Level-order (BFS) traversals on Binary Trees.",
    answer: "*   **Pre-Order (DFS):** Root $\\rightarrow$ Left $\\rightarrow$ Right (Used for copying trees, prefix expressions).\n*   **In-Order (DFS):** Left $\\rightarrow$ Root $\\rightarrow$ Right (Yields sorted order in Binary Search Trees).\n*   **Post-Order (DFS):** Left $\\rightarrow$ Right $\\rightarrow$ Root (Used for deleting trees, postfix evaluation).\n*   **Level-Order (BFS):** Traverses nodes level by level from top to bottom using a Queue."
  },
  {
    title: "Binary Search Tree (BST) vs Self-Balancing Trees (AVL / Red-Black)",
    topic: "DSA Theory", category: "Trees", difficulty: "Hard",
    description: "Why can standard BST search degrade to $O(N)$? How do AVL and Red-Black Trees maintain $O(\\log N)$ time?",
    answer: "A standard BST can degenerate into a linked list ($O(N)$ height) if elements are inserted in sorted order.\n\n*   **AVL Tree:** Strict balancing factor $|height(left) - height(right)| \\le 1$. Rotations keep height closely bounded at $\\approx 1.44 \\log_2 N$. Ideal for lookup-heavy workloads.\n*   **Red-Black Tree:** Slightly looser balance rules using node color bits (Red/Black). Height $\\le 2 \\log_2(N+1)$. Fewer rotations required during insertions/deletions; used in C++ `std::map` and Java `TreeMap`."
  },
  {
    title: "Shortest Path Algorithms: Dijkstra vs Bellman-Ford vs Floyd-Warshall",
    topic: "DSA Theory", category: "Graphs", difficulty: "Hard",
    description: "Compare Dijkstra, Bellman-Ford, and Floyd-Warshall graph algorithms.",
    answer: "| Algorithm | Target | Edge Weights | Time Complexity | Space |\n| :--- | :--- | :--- | :--- | :--- |\n| **Dijkstra** | Single Source | Non-negative only | $O((V+E) \\log V)$ | $O(V)$ |\n| **Bellman-Ford** | Single Source | Handles negative weights & detects negative cycles | $O(V \\cdot E)$ | $O(V)$ |\n| **Floyd-Warshall** | All Pairs | Handles negative weights | $O(V^3)$ | $O(V^2)$ |"
  },
  {
    title: "Dynamic Programming: Top-Down (Memoization) vs Bottom-Up (Tabulation)",
    topic: "DSA Theory", category: "Dynamic Programming", difficulty: "Medium",
    description: "Compare Top-Down Memoization and Bottom-Up Tabulation in Dynamic Programming.",
    answer: "*   **Top-Down (Memoization):** Recursive approach starting from main problem. Caches results of subproblems in a hash map/array. Solves only required subproblems, but has call stack overhead.\n*   **Bottom-Up (Tabulation):** Iterative approach starting from smallest base cases up to target. Fills DP table sequentially. Avoids recursion stack overhead and allows space optimization."
  },
  {
    title: "Disjoint Set Union (DSU / Union-Find)",
    topic: "DSA Theory", category: "Graphs", difficulty: "Hard",
    description: "Explain Disjoint Set Union (DSU) with Path Compression and Union by Rank.",
    answer: "DSU manages a partition of elements into disjoint sets with near-constant time operations:\n\n*   **Find (with Path Compression):** Flattens the tree during lookup so every node points directly to the representative root ($O(\\alpha(N))$ amortized).\n*   **Union (by Rank/Size):** Attaches smaller tree under root of larger tree to keep tree height minimal.\n*   **Time Complexity:** $O(\\alpha(N))$ per operation, where $\\alpha$ is the Inverse Ackermann Function (practically $O(1) < 5$)."
  },
  {
    title: "Minimum Spanning Tree: Prim's vs Kruskal's Algorithm",
    topic: "DSA Theory", category: "Graphs", difficulty: "Medium",
    description: "Compare Prim's and Kruskal's algorithms for finding Minimum Spanning Trees (MST).",
    answer: "*   **Kruskal's Algorithm:** Edge-centric. Sorts all edges by weight and adds edges greedily using DSU to avoid cycles ($O(E \\log E)$ time). Best for sparse graphs.\n*   **Prim's Algorithm:** Node-centric. Grows MST from a starting node by picking the smallest connecting edge using a Min-Heap ($O(E \\log V)$ time). Best for dense graphs."
  }
];

/* ==========================================================================
   3. DATABASE MANAGEMENT SYSTEMS (DBMS) SUBJECTIVE QUESTIONS
   ========================================================================== */
const dbmsSubjectiveQuestions = [
  {
    title: "DBMS vs File Processing System",
    topic: "DBMS", category: "DBMS", difficulty: "Easy",
    description: "Explain Database Management Systems (DBMS) and list 5 key advantages over traditional File Processing Systems.",
    answer: "A DBMS is centralized software for managing structured data.\n\n### Advantages over File Systems:\n1. **Data Redundancy Control:** Eliminates duplicate data across redundant files.\n2. **Data Consistency:** Changes made to a record automatically update all dependent views.\n3. **Concurrent Access:** Handles multiple users querying/updating simultaneously via locks.\n4. **Robust Backup & Recovery:** Automates recovery from system crashes using write-ahead logs (WAL).\n5. **Data Security:** Enforces Granular Role-Based Access Control (RBAC)."
  },
  {
    title: "ACID Properties of Transactions",
    topic: "DBMS", category: "DBMS", difficulty: "Medium",
    description: "Explain the ACID properties of a database transaction and their importance.",
    answer: "*   **Atomicity:** All operations in a transaction complete successfully, or all are rolled back.\n*   **Consistency:** Moves the DB from one valid state complying with all integrity rules to another.\n*   **Isolation:** Concurrent transactions execute without mutual interference.\n*   **Durability:** Committed transactions persist on storage even after server crashes."
  },
  {
    title: "Database Keys (Super, Candidate, Primary, Foreign)",
    topic: "DBMS", category: "DBMS", difficulty: "Easy",
    description: "Define Super Key, Candidate Key, Primary Key, and Foreign Key with examples.",
    answer: "*   **Super Key:** Set of attributes that uniquely identifies a row.\n*   **Candidate Key:** Minimal Super Key without redundant attributes.\n*   **Primary Key:** Selected Candidate Key used as main row identifier (cannot be NULL).\n*   **Foreign Key:** Attribute referencing Primary Key of another table, enforcing referential integrity."
  },
  {
    title: "Database Indexing (Clustered vs Non-Clustered)",
    topic: "DBMS", category: "DBMS", difficulty: "Medium",
    description: "Explain Clustered vs Non-Clustered Indexes in Relational Databases.",
    answer: "*   **Clustered Index:** Dictates physical storage order of rows on disk. Only **one** per table.\n*   **Non-Clustered Index:** Separate index structure containing sorted key pointers to data rows. A table can have **multiple** non-clustered indexes."
  },
  {
    title: "Normalization Forms (1NF, 2NF, 3NF, BCNF)",
    topic: "DBMS", category: "DBMS", difficulty: "Hard",
    description: "Detail the conditions required for 1NF, 2NF, 3NF, and BCNF.",
    answer: "1. **1NF:** Atomic column values; no duplicate rows.\n2. **2NF:** 1NF + No partial dependencies (all non-key attributes fully depend on Primary Key).\n3. **3NF:** 2NF + No transitive dependencies (non-key attributes depend only on Primary Key).\n4. **BCNF:** 3NF + For every functional dependency $X \\rightarrow Y$, $X$ must be a Super Key."
  },
  {
    title: "Transaction Anomalies & Isolation Levels",
    topic: "DBMS", category: "DBMS", difficulty: "Hard",
    description: "Explain Dirty Read, Non-Repeatable Read, and Phantom Read. List SQL Isolation Levels.",
    answer: "### Anomalies:\n*   **Dirty Read:** Reading uncommitted data from another transaction.\n*   **Non-Repeatable Read:** Row value changes between two reads within same transaction.\n*   **Phantom Read:** New rows appear in range query between two reads.\n\n### Isolation Levels:\n1. Read Uncommitted (Allows all anomalies)\n2. Read Committed (Prevents Dirty Read)\n3. Repeatable Read (Prevents Dirty & Non-Repeatable Read)\n4. Serializable (Prevents all anomalies)"
  },
  {
    title: "Two-Phase Locking Protocol (2PL)",
    topic: "DBMS", category: "DBMS", difficulty: "Hard",
    description: "Describe Two-Phase Locking (2PL) and Strict 2PL.",
    answer: "*   **Growing Phase:** Transaction acquires locks, cannot release any.\n*   **Shrinking Phase:** Transaction releases locks, cannot acquire new ones.\n*   **Strict 2PL:** Holds all exclusive locks until transaction commits/rolls back, preventing cascading aborts."
  },
  {
    title: "B+ Tree Index Structure",
    topic: "DBMS", category: "DBMS", difficulty: "Medium",
    description: "Why are B+ Trees preferred over Binary Search Trees for database indexes?",
    answer: "1. High fan-out reduces tree height, requiring fewer disk I/O operations.\n2. Data records/pointers exist only in leaf nodes, allowing sequential leaf range scans via linked lists.\n3. Search time is consistent ($O(\\log_B N)$)."
  },
  {
    title: "WAL (Write-Ahead Logging)",
    topic: "DBMS", category: "DBMS", difficulty: "Medium",
    description: "How does Write-Ahead Logging (WAL) guarantee durability and crash recovery?",
    answer: "Changes are recorded in a log file on non-volatile storage *before* being written to data files on disk. If a crash occurs, the DB replays committed transactions (REDO) and rolls back uncommitted ones (UNDO)."
  },
  {
    title: "SQL Joins (INNER, LEFT, RIGHT, FULL, CROSS)",
    topic: "DBMS", category: "DBMS", difficulty: "Easy",
    description: "Explain the types of SQL Joins.",
    answer: "*   **INNER JOIN:** Returns matching rows in both tables.\n*   **LEFT JOIN:** Returns all rows from left table, matched rows from right.\n*   **RIGHT JOIN:** Returns all rows from right table, matched rows from left.\n*   **FULL JOIN:** Returns rows when match exists in either table.\n*   **CROSS JOIN:** Cartesian product of both tables."
  }
];

/* ==========================================================================
   4. OPERATING SYSTEMS (OS) SUBJECTIVE QUESTIONS
   ========================================================================== */
const osSubjectiveQuestions = [
  {
    title: "Process vs Program vs Thread",
    topic: "OS", category: "OS", difficulty: "Easy",
    description: "Explain Program, Process, and Thread.",
    answer: "*   **Program:** Passive executable file on disk.\n*   **Process:** Active instance of executing program with dedicated memory space.\n*   **Thread:** Lightweight unit of execution within a process sharing Heap/Code segment."
  },
  {
    title: "Process Control Block (PCB) & Context Switching",
    topic: "OS", category: "OS", difficulty: "Medium",
    description: "What is a PCB? Describe CPU Context Switching.",
    answer: "*   **PCB:** Kernel data structure storing process state (PID, Program Counter, Registers, Memory limits, Open files).\n*   **Context Switch:** Saving PCB state of current running process and restoring PCB state of next scheduled process."
  },
  {
    title: "CPU Scheduling Algorithms",
    topic: "OS", category: "OS", difficulty: "Medium",
    description: "Compare FCFS, SJF, Round Robin, and Priority Scheduling.",
    answer: "*   **FCFS:** Non-preemptive, FIFO order; suffers from Convoy Effect.\n*   **SJF:** Minimal average wait time; risk of starvation for long jobs.\n*   **Round Robin:** Preemptive time quantum slicing; fair for interactive systems.\n*   **Priority:** Executes highest priority process first; starvation solved via Aging."
  },
  {
    title: "Deadlock Conditions & Handling",
    topic: "OS", category: "OS", difficulty: "Hard",
    description: "State the 4 Coffman deadlock conditions and methods to handle deadlocks.",
    answer: "### Conditions:\n1. Mutual Exclusion 2. Hold & Wait 3. No Preemption 4. Circular Wait.\n### Handling Methods:\n*   **Avoidance:** Banker's Algorithm (safe state checking).\n*   **Prevention:** Break at least 1 Coffman condition.\n*   **Detection & Recovery:** Kill deadlocked processes or preempt resources."
  },
  {
    title: "Virtual Memory, Paging, and Thrashing",
    topic: "OS", category: "OS", difficulty: "Hard",
    description: "Explain Virtual Memory, Page Faults, and Thrashing.",
    answer: "*   **Virtual Memory:** Uses disk storage to emulate additional physical RAM.\n*   **Page Fault:** Hardware interrupt when process accesses unmapped virtual page.\n*   **Thrashing:** High paging activity swapping pages constantly due to excessive multiprogramming."
  },
  {
    title: "Mutex vs Semaphore",
    topic: "OS", category: "OS", difficulty: "Medium",
    description: "Differentiate between Mutex and Semaphore.",
    answer: "Mutex has ownership (unlocked only by thread that locked it). Semaphore is a signaling counter used for multi-process synchronization."
  },
  {
    title: "RAID Storage Architecture",
    topic: "OS", category: "OS", difficulty: "Medium",
    description: "Explain RAID 0, RAID 1, RAID 5, and RAID 10.",
    answer: "*   **RAID 0:** Striping (High speed, 0 fault tolerance).\n*   **RAID 1:** Mirroring (Redundancy, 50% capacity).\n*   **RAID 5:** Block-level striping with distributed parity (Tolerates 1 disk failure).\n*   **RAID 10:** Striped set of mirrored disks (High performance + redundancy)."
  }
];

/* ==========================================================================
   5. COMPUTER NETWORKS (CN) SUBJECTIVE QUESTIONS
   ========================================================================== */
const networksSubjectiveQuestions = [
  {
    title: "OSI Model vs TCP/IP Model",
    topic: "Networks", category: "Networks", difficulty: "Easy",
    description: "Compare OSI 7-layer model with TCP/IP 4-layer model.",
    answer: "OSI has Physical, Data Link, Network, Transport, Session, Presentation, Application. TCP/IP compresses into Link, Internet, Transport, Application."
  },
  {
    title: "TCP vs UDP Comparison",
    topic: "Networks", category: "Networks", difficulty: "Medium",
    description: "Contrast TCP and UDP protocols.",
    answer: "TCP is connection-oriented, reliable, ordered, slower. UDP is connectionless, fast, best-effort, unordered."
  },
  {
    title: "TCP 3-Way Handshake & 4-Way Termination",
    topic: "Networks", category: "Networks", difficulty: "Hard",
    description: "Describe TCP 3-Way Handshake and Termination.",
    answer: "Handshake: SYN -> SYN-ACK -> ACK. Termination: FIN -> ACK -> FIN -> ACK."
  },
  {
    title: "DNS Resolution Process",
    topic: "Networks", category: "Networks", difficulty: "Medium",
    description: "Explain DNS recursive lookup steps for google.com.",
    answer: "Browser Cache -> OS Cache -> Resolver -> Root Server -> TLD Server -> Authoritative Server -> IP returned."
  },
  {
    title: "HTTP vs HTTPS Protocols",
    topic: "Networks", category: "Networks", difficulty: "Easy",
    description: "Explain HTTP vs HTTPS and TLS/SSL encryption.",
    answer: "HTTP (port 80) is plain text. HTTPS (port 443) uses TLS/SSL to encrypt HTTP communications asynchronously."
  },
  {
    title: "MAC Address vs IP Address",
    topic: "Networks", category: "Networks", difficulty: "Easy",
    description: "Distinguish MAC Address and IP Address.",
    answer: "MAC address (Layer 2, 48-bit hex) is permanent physical NIC identifier. IP address (Layer 3, 32-bit/128-bit) is logical network routing address."
  }
];

/* ==========================================================================
   6. OBJECT ORIENTED PROGRAMMING (OOP) SUBJECTIVE QUESTIONS
   ========================================================================== */
const oopSubjectiveQuestions = [
  {
    title: "Four Pillars of OOP",
    topic: "OOP", category: "OOP", difficulty: "Easy",
    description: "Explain Encapsulation, Inheritance, Polymorphism, and Abstraction.",
    answer: "Encapsulation bundles data/methods; Inheritance enables code reuse; Polymorphism provides uniform interface; Abstraction hides implementation details."
  },
  {
    title: "Abstract Class vs Interface",
    topic: "OOP", category: "OOP", difficulty: "Medium",
    description: "Compare Abstract Class and Interface.",
    answer: "Abstract classes preserve state/fields and support single inheritance. Interfaces define contracts, support multiple inheritance."
  },
  {
    title: "Overloading vs Overriding",
    topic: "OOP", category: "OOP", difficulty: "Easy",
    description: "Distinguish Method Overloading and Method Overriding.",
    answer: "Overloading: Compile-time polymorphism (same name, different arguments). Overriding: Runtime polymorphism (same signature in subclass)."
  },
  {
    title: "Diamond Problem & Solutions",
    topic: "OOP", category: "OOP", difficulty: "Hard",
    description: "Explain the Diamond Problem in multiple inheritance.",
    answer: "Ambiguity when subclass inherits overridden method from multiple parents. Solved in C++ via Virtual Inheritance, in Java via Interfaces."
  },
  {
    title: "SOLID Principles in Software Engineering",
    topic: "OOP", category: "OOP", difficulty: "Hard",
    description: "Explain the 5 SOLID principles of Object Oriented Design.",
    answer: "*   **Single Responsibility:** Class should have only one reason to change.\n*   **Open/Closed:** Open for extension, closed for modification.\n*   **Liskov Substitution:** Subtypes must be substitutable for their base types.\n*   **Interface Segregation:** Prefer small specific interfaces over large general ones.\n*   **Dependency Inversion:** Depend upon abstractions, not concrete implementations."
  }
];

/* ==========================================================================
   7. SYSTEM DESIGN SUBJECTIVE QUESTIONS
   ========================================================================== */
const systemDesignSubjectiveQuestions = [
  {
    title: "CAP Theorem Trade-Offs",
    topic: "System Design", category: "System Design", difficulty: "Medium",
    description: "Explain Consistency, Availability, and Partition Tolerance.",
    answer: "Distributed systems under partition (P) must choose between Consistency (CP - HBase) or Availability (AP - Cassandra)."
  },
  {
    title: "Horizontal vs Vertical Scaling",
    topic: "System Design", category: "System Design", difficulty: "Easy",
    description: "Differentiate Scale-Up vs Scale-Out.",
    answer: "Scale-Up adds hardware specs to single machine. Scale-Out adds nodes to server pool."
  },
  {
    title: "Consistent Hashing Ring",
    topic: "System Design", category: "System Design", difficulty: "Hard",
    description: "Why use Consistent Hashing over modulo hashing?",
    answer: "Remapping on node addition/removal affects only $K/N$ keys on average, preventing cache miss storms."
  },
  {
    title: "Database Sharding & Replication",
    topic: "System Design", category: "System Design", difficulty: "Medium",
    description: "What is Database Sharding vs Master-Slave Replication?",
    answer: "Sharding partitions dataset horizontally across separate servers. Replication copies exact database across nodes for read scaling and failover."
  },
  {
    title: "Caching Strategies (Write-Through vs Write-Back)",
    topic: "System Design", category: "System Design", difficulty: "Medium",
    description: "Compare Write-Through and Write-Back caching strategies.",
    answer: "*   **Write-Through:** Data written to cache and DB simultaneously (Consistent, higher write latency).\n*   **Write-Back:** Data written to cache immediately, async written to DB later (Fast writes, risk of data loss on crash)."
  }
];

/* ==========================================================================
   8. CS FUNDAMENTALS SUBJECTIVE QUESTIONS
   ========================================================================== */
const csFundamentalsSubjectiveQuestions = [
  {
    title: "SDLC Models (Waterfall vs Agile)",
    topic: "CS Fundamentals", category: "CS Fundamentals", difficulty: "Easy",
    description: "Compare Waterfall and Agile software development lifecycles.",
    answer: "Waterfall is sequential and rigid. Agile is iterative, sprint-based, and adaptable to changing customer requirements."
  },
  {
    title: "Load Balancer Routing Algorithms",
    topic: "CS Fundamentals", category: "CS Fundamentals", difficulty: "Medium",
    description: "Explain Round-Robin, Least Connections, and IP Hash load balancing.",
    answer: "Round-Robin rotates requests evenly; Least Connections routes to server with fewest active connections; IP Hash maps client IP to server."
  },
  {
    title: "REST API Principles",
    topic: "CS Fundamentals", category: "CS Fundamentals", difficulty: "Easy",
    description: "List the 6 architectural constraints of RESTful Web APIs.",
    answer: "1. Client-Server 2. Stateless 3. Cacheable 4. Uniform Interface 5. Layered System 6. Code on Demand (optional)."
  }
];

function generateDsaQuestions() {
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  const striverQuestionsPath = path.join(__dirname, "striver_seeded_questions.json");
  const list = JSON.parse(fs.readFileSync(striverQuestionsPath, "utf8"));
  return list;
}

export async function seedDatabase() {
  await connectDB();

  console.log("Seeding Database with All 50 LeetCode SQL, DSA Theory & Authentic CS Core Questions...");
  await Question.deleteMany({});

  const dsaList = generateDsaQuestions(); 
  
  const allQuestions = [
    ...dsaList,
    ...leetcodeTopSql50,
    ...dsaTheoryQuestions,
    ...dbmsSubjectiveQuestions,
    ...osSubjectiveQuestions,
    ...networksSubjectiveQuestions,
    ...oopSubjectiveQuestions,
    ...systemDesignSubjectiveQuestions,
    ...csFundamentalsSubjectiveQuestions
  ];

  await Question.insertMany(allQuestions);

  console.log(`\n==============================================`);
  console.log(`🎉 AUTHENTIC FULL SEEDING COMPLETED SUCCESSFULLY!`);
  console.log(`----------------------------------------------`);
  console.log(`DSA Questions:             ${dsaList.length}`);
  console.log(`SQL Questions:             ${leetcodeTopSql50.length}`);
  console.log(`DSA Theory Questions:      ${dsaTheoryQuestions.length}`);
  console.log(`DBMS Questions:            ${dbmsSubjectiveQuestions.length}`);
  console.log(`OS Questions:              ${osSubjectiveQuestions.length}`);
  console.log(`Networks Questions:        ${networksSubjectiveQuestions.length}`);
  console.log(`OOP Questions:             ${oopSubjectiveQuestions.length}`);
  console.log(`System Design Questions:   ${systemDesignSubjectiveQuestions.length}`);
  console.log(`CS Fundamentals Questions: ${csFundamentalsSubjectiveQuestions.length}`);
  console.log(`----------------------------------------------`);
  console.log(`Total Database Questions:  ${allQuestions.length}`);
  console.log(`==============================================\n`);

  const adminExists = await User.findOne({ email: "admin@interviewprep.com" });
  if (!adminExists) {
    await User.create({
      name: "Admin",
      email: "admin@interviewprep.com",
      password: "admin123",
      role: "admin"
    });
    console.log("Admin user created -> admin@interviewprep.com / admin123");
  }
}

if (process.argv[1] && (process.argv[1].endsWith("seed.js") || process.argv[1].endsWith("generate_full_seed.js"))) {
  seedDatabase().then(() => {
    mongoose.connection.close();
    process.exit(0);
  }).catch((err) => {
    console.error("Seeding error:", err);
    process.exit(1);
  });
}
