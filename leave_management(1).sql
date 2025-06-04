-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1:3306
-- Generation Time: May 29, 2025 at 09:02 AM
-- Server version: 9.1.0
-- PHP Version: 8.3.14

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `leave_management`
--

-- --------------------------------------------------------

--
-- Table structure for table `appraisal_periods`
--

DROP TABLE IF EXISTS `appraisal_periods`;
CREATE TABLE IF NOT EXISTS `appraisal_periods` (
  `id` int NOT NULL AUTO_INCREMENT,
  `period_name` varchar(100) DEFAULT NULL,
  `start_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `employees`
--

DROP TABLE IF EXISTS `employees`;
CREATE TABLE IF NOT EXISTS `employees` (
  `id` int NOT NULL AUTO_INCREMENT,
  `employee_id` varchar(100) DEFAULT NULL,
  `name` varchar(255) DEFAULT NULL,
  `department` varchar(100) DEFAULT NULL,
  `supervisor_id` int DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `leave_monthly_summary`
--

DROP TABLE IF EXISTS `leave_monthly_summary`;
CREATE TABLE IF NOT EXISTS `leave_monthly_summary` (
  `id` int NOT NULL AUTO_INCREMENT,
  `employee_id` varchar(255) DEFAULT NULL,
  `leave_type` varchar(50) DEFAULT NULL,
  `month_year` varchar(7) DEFAULT NULL,
  `total_days` float DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `leave_requests`
--

DROP TABLE IF EXISTS `leave_requests`;
CREATE TABLE IF NOT EXISTS `leave_requests` (
  `id` int NOT NULL AUTO_INCREMENT,
  `employee_id` varchar(100) DEFAULT NULL,
  `fullname` varchar(255) NOT NULL,
  `department` varchar(255) NOT NULL,
  `leave_state` varchar(255) NOT NULL,
  `start_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  `leave_type` varchar(50) DEFAULT NULL,
  `reason` text,
  `status` enum('Pending','Pre-Planned','Approved','Rejected') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT 'Pending',
  `preplan_note` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=MyISAM AUTO_INCREMENT=43 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `leave_requests`
--

INSERT INTO `leave_requests` (`id`, `employee_id`, `fullname`, `department`, `leave_state`, `start_date`, `end_date`, `leave_type`, `reason`, `status`, `preplan_note`) VALUES
(38, 'bml015', 'DennisGikuma Irungu', 'ict', 'pre-plan', '2025-11-11', '2025-11-12', 'Annual Leave', NULL, 'Pre-Planned', 'Resting Days'),
(37, 'bml015', 'DennisGikuma Irungu', 'ict', 'pre-plan', '2025-10-16', '2025-10-16', 'Annual Leave', NULL, 'Pre-Planned', 'Resting Days'),
(36, 'bml015', 'DennisGikuma Irungu', 'ict', 'pre-plan', '2025-09-17', '2025-09-17', 'Annual Leave', NULL, 'Pre-Planned', 'Resting Days'),
(35, 'bml015', 'DennisGikuma Irungu', 'ict', 'pre-plan', '2025-07-15', '2025-07-16', 'Annual Leave', NULL, 'Pre-Planned', 'Resting Days'),
(34, 'bml015', 'DennisGikuma Irungu', 'ict', 'apply', '2025-07-23', '2025-07-25', 'Annual Leave', NULL, 'Pending', NULL),
(33, 'bml015', 'DennisGikuma Irungu', 'ict', 'pre-plan', '2025-10-07', '2025-10-09', 'Annual Leave', NULL, 'Pre-Planned', 'Personal Days To Rest\n'),
(32, 'bml015', 'DennisGikuma Irungu', 'ict', 'pre-plan', '2025-09-16', '2025-09-16', 'Annual Leave', NULL, 'Pre-Planned', 'Personal Days To Rest\n'),
(31, 'bml015', 'DennisGikuma Irungu', 'ict', 'pre-plan', '2025-07-15', '2025-07-17', 'Annual Leave', NULL, 'Pre-Planned', 'Personal Days To Rest\n'),
(30, 'bml015', 'DennisGikuma Irungu', 'ict', 'pre-plan', '2025-11-13', '2025-11-13', 'Annual Leave', NULL, 'Pre-Planned', 'Personal Days'),
(29, 'bml015', 'DennisGikuma Irungu', 'ict', 'pre-plan', '2025-10-15', '2025-10-16', 'Annual Leave', NULL, 'Pre-Planned', 'Personal Days'),
(28, 'bml015', 'DennisGikuma Irungu', 'ict', 'pre-plan', '2025-08-12', '2025-08-13', 'Annual Leave', NULL, 'Pre-Planned', 'Personal Days'),
(27, 'bml015', 'DennisGikuma Irungu', 'ict', 'apply', '2025-06-02', '2025-06-04', 'Annual Leave', 'Their is so much work pending. Apply for leave next month.\n\nThank You', 'Rejected', NULL),
(39, 'bml012', 'Diana Moraa Kangwana', 'finance & administration', 'pre-plan', '2025-06-10', '2025-06-10', 'Annual Leave', NULL, 'Pre-Planned', 'Personal Days'),
(40, 'bml012', 'Diana Moraa Kangwana', 'finance & administration', 'pre-plan', '2025-08-12', '2025-08-13', 'Annual Leave', NULL, 'Pre-Planned', 'Personal Days'),
(41, 'bml012', 'Diana Moraa Kangwana', 'finance & administration', 'pre-plan', '2025-10-16', '2025-10-16', 'Annual Leave', NULL, 'Pre-Planned', 'Personal Days'),
(42, 'bml015', 'DennisGikuma Irungu', 'ict', 'apply', '2025-06-11', '2025-06-11', 'Study Leave', NULL, 'Pending', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `otps`
--

DROP TABLE IF EXISTS `otps`;
CREATE TABLE IF NOT EXISTS `otps` (
  `id` int NOT NULL AUTO_INCREMENT,
  `otp` varchar(20) DEFAULT NULL,
  `supervisor` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `is_used` tinyint(1) DEFAULT '0',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `used_at` datetime DEFAULT NULL,
  `is_universal` tinyint(1) DEFAULT '0',
  PRIMARY KEY (`id`),
  UNIQUE KEY `otp` (`otp`)
) ENGINE=MyISAM AUTO_INCREMENT=20 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `otps`
--

INSERT INTO `otps` (`id`, `otp`, `supervisor`, `is_used`, `created_at`, `used_at`, `is_universal`) VALUES
(18, '439022', 'Mary Mundia', 0, '2025-05-28 15:18:12', NULL, 0),
(15, '505816', 'Gideon Wandabi', 0, '2025-05-28 12:55:04', NULL, 0),
(16, '351880', 'Gideon Wandabi', 0, '2025-05-28 14:07:48', NULL, 0),
(17, '891685', 'Gideon Wandabi', 0, '2025-05-28 14:29:15', NULL, 0);

-- --------------------------------------------------------

--
-- Table structure for table `self_assessments`
--

DROP TABLE IF EXISTS `self_assessments`;
CREATE TABLE IF NOT EXISTS `self_assessments` (
  `id` int NOT NULL AUTO_INCREMENT,
  `employee_id` varchar(100) DEFAULT NULL,
  `period_id` int DEFAULT NULL,
  `assessment_text` text,
  `submitted_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `supervisor_reviews`
--

DROP TABLE IF EXISTS `supervisor_reviews`;
CREATE TABLE IF NOT EXISTS `supervisor_reviews` (
  `id` int NOT NULL AUTO_INCREMENT,
  `employee_id` varchar(100) DEFAULT NULL,
  `period_id` int DEFAULT NULL,
  `review_text` text,
  `score` int DEFAULT NULL,
  `reviewed_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
CREATE TABLE IF NOT EXISTS `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `fullname` varchar(255) DEFAULT NULL,
  `username` varchar(100) DEFAULT NULL,
  `password` varchar(255) DEFAULT NULL,
  `status` enum('user','admin') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL DEFAULT 'user',
  `eimail` varchar(255) DEFAULT NULL,
  `join_date` date DEFAULT NULL,
  `department` enum('none','management','claims','underwriting','ict','finance & administration','operations','management','hr','marketing','business development','legal','sales','customer service','procurement','product management','project management','data analysis') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `supervisor` varchar(255) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=MyISAM AUTO_INCREMENT=38 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `fullname`, `username`, `password`, `status`, `eimail`, `join_date`, `department`, `supervisor`) VALUES
(1, 'Admin', 'admin', '$2a$12$OSVRgbCM/m6b72BCs2KKBebSvU6LcWrqJrgJqln7gTZKHXfgnXQX6', 'admin', 'admin@birdviewinsurance.com', '2025-01-06', 'operations', ''),
(3, 'DennisGikuma Irungu', 'bml015', '$2b$10$QZwHENOcNqtoFaqnzc6Wx.ZFOCXcQy69GNFzHGwuto00jlz9PwKza', 'user', 'dgikuma@birdviewinsurance.com', '2025-02-17', 'ict', 'DennisGikuma Irungu'),
(7, 'Mary Mundia', 'bml005', '$2b$10$TqGbUfjfmNJ3zGzD3ukcz.mK2FBYcRNgOoRP.bHWK5UHzVvle8d/i', 'user', 'Mmundia@birdviewinsurance.com', '2025-01-06', 'finance & administration', 'James Irungu Kimani'),
(15, 'Anida Kimtai', 'bml007', '$2b$10$MDTjRYs5ZdtkgLMLuv0sBeAeVxsMXU9teliZj5NM344sxtXOst45i', 'user', 'akimtai@birdviewinsurance.com', '2025-01-06', 'business development', 'James Irungu Kimani'),
(23, 'Patrick Kihuria', 'bml006', '$2b$10$IIl3XSGUBLn5widmuW3T9uREtsXHReQt/P4mBnGy6kUFbF8cjXeyy', 'user', 'pkihuria@birdviewinsurance.com', '2025-01-06', 'underwriting', 'James Irungu Kimani'),
(24, 'James Obare', 'bml008', '$2b$10$GkJDwz.ecV/io2RKcjegwebOT9ixeAp7osmFAqQUHXS4HCXiCck1C', 'user', 'jnyakundi@birdviewinsurance.com', '2025-01-06', 'hr', 'James Irungu Kimani'),
(19, 'Cyril Mugadhi', 'bml014', '$2b$10$K8vvQcHm90/UEA8M8Igd/uGOcMHP0fXFscchKjN3nmLIE4ZfmqG3C', 'user', 'cyril@birdviewinsurance.com', '2025-02-03', 'customer service', 'Patrick Kihuria'),
(25, 'James Irungu Kimani', 'bml002', '$2a$12$1CPTn2qFK6IudQ8PTkrrveDKgAxD.AUklK8Yb5z.raGlnlVFuYu4G', 'user', 'jkimani@birdviewinsurance.com', '2025-01-06', 'management', 'James Irungu Kimani'),
(26, 'Priscillah Kinuthia', 'bml013', '$2a$12$OSVRgbCM/m6b72BCs2KKBebSvU6LcWrqJrgJqln7gTZKHXfgnXQX6', 'user', 'pkinuthia@birdviewinsurance.com', '2025-02-03', 'business development', ''),
(31, 'Rivola Maroko', 'bml011', '$2b$10$IOGSkQQ30HASbkBXeq/O8emasqxpBMb2sELJlInXEB4PA9RSj995.', 'user', 'rmaroko@birdviewinsurance.com', '2025-02-03', 'customer service', ''),
(27, 'Obed Menjeri', 'bml009', '$2b$10$0T9YeRz4.eO/q7gFXH7x2OU5nTug4GnG4ZOWMs.omMaASgR0VInwq', 'user', 'omenjeri@birdviewinsurance.com', '2025-01-06', 'business development', 'James Irungu Kimani'),
(30, 'Diana Moraa Kangwana', 'bml012', '$2b$10$esOryfxSH5fJ8LVdLdK4YOB7yQXEd3FxfAC5fTCUopneqoG/W2orC', 'user', 'kdiana@birdviewinsurance.com', '2025-02-03', 'finance & administration', 'Mary Mundia'),
(29, 'Faith Mwende', 'bml004', '$2b$10$F9M8fExlPWNPSTp2ikoXk.OVSpwUBONn/SyLymlieTSxT5p0nJ9ba', 'user', 'Fmwende@birdviewinsurance.com', '2025-01-06', 'finance & administration', 'Mary Mundia'),
(32, 'Mercy Andaro', 'bml010', '$2b$10$xnt2qoVJYYOXNy6qyZbVOe8HUhmNdoGTLBnR6mTyc3JZ94xJECotK', 'user', 'Mandaro@birdviewinsurance.com', '2025-01-06', 'claims', 'James Irungu Kimani'),
(33, 'Josephine Gatwiri', 'bml017', '$2b$10$gLFGTgdkHOTrUvuwwhyEieQBz5/2wFpJHs0c4C/iqeFVdxwHfV.Wa', 'user', 'Jgatwiri@birdviewinsurance.com', '2025-02-03', 'business development', 'Obed Menjeri'),
(34, 'Gideon Wandabi', 'bml016', '$2b$10$R4IujjL3DgWTv8OTjJUTkeXJnN0R70LiadKaHjBfjnEQrGm7NUScW', 'user', 'gwandabi@birdviewinsurance.com', '2025-05-01', 'ict', 'Anida Kimtai'),
(35, 'Fabian Boera', 'bml018', '$2b$10$80Ryxbauj5K0Yb1jL7ScWeETy3Ep3mY6ZcYm5ZO6z9r9YA5/GAOW.', 'user', 'Fboera@birdviewinsurance.com', '2025-05-01', 'marketing', 'Mary Kiraguri'),
(36, 'Ann Kinaynjui', 'bml019', '$2b$10$ydmcSC641uVE1rhbNzc0cOHEJEvgy4MUxe4tzowiVatIO9uYOgNzq', 'user', 'Akinyanjui@birdviewinsurance.com', '2025-05-01', 'business development', 'James Irungu Kimani'),
(37, 'Mary Kiraguri', 'bml020', '$2b$10$XQDpn9bEIu.M82o2PERtkeVyxERlwJr8qvroAKe/P.cO.E3gboCyy', 'user', 'Mkiraguri@birdviewinsurance.com', '2025-03-03', 'marketing', 'James Irungu Kimani');

--
-- Triggers `users`
--
DROP TRIGGER IF EXISTS `before_users_insert`;
DELIMITER $$
CREATE TRIGGER `before_users_insert` BEFORE INSERT ON `users` FOR EACH ROW BEGIN
  IF NEW.status = 'supervisor' THEN
    SET NEW.supervisor_id = CONCAT(NEW.username, '-', NEW.username);
  END IF;
END
$$
DELIMITER ;

-- --------------------------------------------------------

--
-- Stand-in structure for view `valid_otps`
-- (See below for the actual view)
--
DROP VIEW IF EXISTS `valid_otps`;
CREATE TABLE IF NOT EXISTS `valid_otps` (
`created_at` datetime
,`id` int
,`is_universal` tinyint(1)
,`is_used` tinyint(1)
,`otp` varchar(20)
,`supervisor` varchar(255)
,`used_at` datetime
);

-- --------------------------------------------------------

--
-- Table structure for table `year_leave_count`
--

DROP TABLE IF EXISTS `year_leave_count`;
CREATE TABLE IF NOT EXISTS `year_leave_count` (
  `id` int NOT NULL AUTO_INCREMENT,
  `date` date NOT NULL,
  `username` varchar(100) NOT NULL,
  `leave_count` decimal(5,2) NOT NULL DEFAULT '0.00',
  `last_updated` date NOT NULL,
  `year` int NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_user_year` (`username`,`year`)
) ENGINE=MyISAM AUTO_INCREMENT=34 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `year_leave_count`
--

INSERT INTO `year_leave_count` (`id`, `date`, `username`, `leave_count`, `last_updated`, `year`) VALUES
(33, '2025-02-02', 'bml012', 3.00, '2025-05-28', 2025),
(32, '2025-01-05', 'admin', 8.75, '2025-05-28', 2025),
(31, '2025-02-16', 'bml015', 5.06, '2025-05-29', 2025);

-- --------------------------------------------------------

--
-- Structure for view `valid_otps`
--
DROP TABLE IF EXISTS `valid_otps`;

DROP VIEW IF EXISTS `valid_otps`;
CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `valid_otps`  AS SELECT `otps`.`id` AS `id`, `otps`.`otp` AS `otp`, `otps`.`supervisor` AS `supervisor`, `otps`.`is_used` AS `is_used`, `otps`.`created_at` AS `created_at`, `otps`.`used_at` AS `used_at`, `otps`.`is_universal` AS `is_universal` FROM `otps` WHERE ((`otps`.`created_at` >= (now() - interval 1 hour)) AND (`otps`.`is_used` = 0)) ;

DELIMITER $$
--
-- Events
--
DROP EVENT IF EXISTS `delete_expired_otps`$$
CREATE DEFINER=`root`@`localhost` EVENT `delete_expired_otps` ON SCHEDULE EVERY 1 HOUR STARTS '2025-05-27 15:23:54' ON COMPLETION NOT PRESERVE ENABLE DO DELETE FROM otps WHERE created_at < NOW() - INTERVAL 1 DAY$$

DROP EVENT IF EXISTS `delete_used_otps`$$
CREATE DEFINER=`root`@`localhost` EVENT `delete_used_otps` ON SCHEDULE EVERY 30 MINUTE STARTS '2025-05-29 08:28:23' ON COMPLETION NOT PRESERVE ENABLE DO DELETE FROM otps
  WHERE is_used = TRUE$$

DELIMITER ;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
