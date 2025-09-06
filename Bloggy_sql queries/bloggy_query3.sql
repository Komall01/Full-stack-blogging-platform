USE blogdb;
GO

SELECT * FROM posts;
ALTER TABLE posts
ADD slug NVARCHAR(255) NULL;
UPDATE posts
SET slug = LOWER(REPLACE(title, ' ', '-'))
WHERE slug IS NULL;
ALTER TABLE posts
ALTER COLUMN slug NVARCHAR(255) NOT NULL;

ALTER TABLE posts
ADD CONSTRAINT UQ_Post_Slug UNIQUE(slug);

SELECT slug, COUNT(*) AS cnt
FROM posts
GROUP BY slug
HAVING COUNT(*) > 1;


WITH CTE AS (
    SELECT *,
           ROW_NUMBER() OVER(PARTITION BY slug ORDER BY id) AS rn
    FROM posts
)
UPDATE CTE
SET slug = slug + '-' + CAST(rn AS VARCHAR)
WHERE rn > 1;

SELECT slug, COUNT(*) AS cnt
FROM posts
GROUP BY slug
HAVING COUNT(*) > 1;

ALTER TABLE posts
ADD CONSTRAINT UQ_Post_Slug UNIQUE(slug);

select* from posts;
