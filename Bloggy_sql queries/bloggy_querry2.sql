USE blogdb;
GO
DROP TABLE Posts;

-- Insert more sample blogs
INSERT INTO Posts (title, content, author)
VALUES 
('Third Blog', 'Learning how to connect Angular and Spring Boot.', 'Komal'),
('Fourth Blog', 'This blog comes directly from SQL Server.', 'Admin');
GO

-- View all blogs
SELECT * FROM Posts;
