IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = 'FitnessStoreDB')
BEGIN
    CREATE DATABASE FitnessStoreDB;
END
GO

USE FitnessStoreDB;
GO

IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = 'Categories')
BEGIN
    CREATE TABLE dbo.Categories (
        CategoryId INT IDENTITY(1,1) PRIMARY KEY,
        CategoryName NVARCHAR(50) NOT NULL
    );
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = 'Suppliers')
BEGIN
    CREATE TABLE dbo.Suppliers (
        SupplierId INT IDENTITY(1,1) PRIMARY KEY,
        SupplierName NVARCHAR(50) NOT NULL,
        ContactPhone NVARCHAR(20)
    );
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = 'Products')
BEGIN
    CREATE TABLE dbo.Products (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        Name NVARCHAR(100) NOT NULL,
        Description NVARCHAR(MAX),
        Price DECIMAL(10,2),
        ProductImage VARBINARY(MAX),
        CategoryId INT NOT NULL,
        SupplierId INT NOT NULL,
        CreatedAt DATETIME NOT NULL DEFAULT GETDATE(),

        CONSTRAINT FK_Products_Categories FOREIGN KEY (CategoryId) REFERENCES dbo.Categories(CategoryId),
        CONSTRAINT FK_Products_Suppliers FOREIGN KEY (SupplierId) REFERENCES dbo.Suppliers(SupplierId)
    );
END
GO



CREATE OR ALTER PROCEDURE dbo.sp_Products_Create
    @Name NVARCHAR(100),
    @Description NVARCHAR(MAX),
    @Price DECIMAL(10,2),
    @ProductImage VARBINARY(MAX) = NULL,
    @CategoryId INT,
    @SupplierId INT
AS
BEGIN
    INSERT INTO dbo.Products (Name, Description, Price, ProductImage, CategoryId, SupplierId)
    VALUES (@Name, @Description, @Price, @ProductImage, @CategoryId, @SupplierId);
END;
GO

CREATE OR ALTER PROCEDURE dbo.sp_Products_Update
    @Id INT,
    @Name NVARCHAR(100) = NULL,
    @Description NVARCHAR(MAX) = NULL,
    @Price DECIMAL(10,2) = NULL,
    @ProductImage VARBINARY(MAX) = NULL,
    @CategoryId INT = NULL,
    @SupplierId INT = NULL
AS
BEGIN
    UPDATE dbo.Products
    SET 
        Name = ISNULL(@Name, Name),
        Description = ISNULL(@Description, Description),
        Price = ISNULL(@Price, Price),
        ProductImage = ISNULL(@ProductImage, ProductImage),
        CategoryId = CASE WHEN @CategoryId IS NULL OR @CategoryId = 0 THEN CategoryId ELSE @CategoryId END,
        SupplierId = CASE WHEN @SupplierId IS NULL OR @SupplierId = 0 THEN SupplierId ELSE @SupplierId END
    WHERE Id = @Id;
END;
GO

CREATE OR ALTER PROCEDURE dbo.sp_Products_GetAll
    @SearchText NVARCHAR(100) = NULL
AS
BEGIN
    SELECT 
        P.Id, P.Name, P.Description, P.Price, P.ProductImage, P.CreatedAt, 
        P.CategoryId, C.CategoryName, 
        P.SupplierId, S.SupplierName
    FROM dbo.Products P
    INNER JOIN dbo.Categories C ON P.CategoryId = C.CategoryId
    INNER JOIN dbo.Suppliers S ON P.SupplierId = S.SupplierId
    WHERE @SearchText IS NULL OR P.Name LIKE '%' + @SearchText + '%'
    ORDER BY P.CreatedAt DESC;
END;
GO

CREATE OR ALTER PROCEDURE dbo.sp_Products_GetById
    @Id INT
AS
BEGIN
    SELECT 
        P.Id, P.Name, P.Description, P.Price, P.ProductImage, P.CreatedAt, 
        P.CategoryId, C.CategoryName, 
        P.SupplierId, S.SupplierName
    FROM dbo.Products P
    INNER JOIN dbo.Categories C ON P.CategoryId = C.CategoryId
    INNER JOIN dbo.Suppliers S ON P.SupplierId = S.SupplierId
    WHERE P.Id = @Id;
END;
GO

CREATE OR ALTER PROCEDURE dbo.sp_Products_Delete
    @Id INT
AS
BEGIN
    DELETE FROM dbo.Products WHERE Id = @Id;
END;
GO
EXEC dbo.sp_Products_GetAll;