-- create database
CREATE DATABASE blogdb;
GO

-- create login (server-level principal) and user (db principal)
CREATE LOGIN bloguser WITH PASSWORD = 'Blog@1234';
GO

USE blogdb;
GO

CREATE USER bloguser FOR LOGIN bloguser;
GO

-- give db_owner role so this user can create tables etc.
EXEC sp_addrolemember N'db_owner', N'bloguser';
GO
