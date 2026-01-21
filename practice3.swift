import Foundation

// 1. ИНТЕРФЕЙС (PROTOCOL)
// В Swift интерфейсы называются протоколами. 
// Это список правил, которые объект ОБЯЗАН выполнить. [cite: 20]
protocol AccessPolicy {
    func canAccess(facility: Facility) -> Bool
}

// 2. БАЗОВЫЙ КЛАСС (PERSON) - Инкапсуляция
// Мы используем 'open' или просто 'class'. Свойства скрыты (private(set)), 
// чтобы их нельзя было случайно изменить извне. [cite: 14, 19]
class Person {
    let id: String
    let name: String
    let role: String
    
    init(id: String, name: String, role: String) {
        self.id = id
        self.name = name
        self.role = role
    }
    
    // Метод, который будет переопределен в подклассах (Полиморфизм) 
    func getDescription() -> String {
        return "ID: \(id), Name: \(name), Role: \(role)"
    }
}

// 3. ПОДКЛАССЫ (НАСЛЕДОВАНИЕ) 
class Student: Person, AccessPolicy {
    let major: String
    
    init(id: String, name: String, major: String) {
        self.major = major
        super.init(id: id, name: name, role: "Student")
    }
    
    override func getDescription() -> String {
        return super.getDescription() + ", Major: \(major)"
    }
    
    // Логика доступа для студента
    func canAccess(facility: Facility) -> Bool {
        // Студенты не могут заходить в лаборатории без спец. разрешения
        return facility.type != .laboratory
    }
}

class Lecturer: Person, AccessPolicy {
    let department: String
    
    init(id: String, name: String, department: String) {
        self.department = department
        super.init(id: id, name: name, role: "Lecturer")
    }
    
    func canAccess(facility: Facility) -> Bool {
        // Преподаватели могут заходить везде [cite: 17]
        return true
    }
}

// 4. МОДЕЛИРОВАНИЕ ПОМЕЩЕНИЙ (FACILITY) [cite: 16]
enum FacilityType {
    case room, laboratory, office
}

class Facility {
    let name: String
    let type: FacilityType
    
    init(name: String, type: FacilityType) {
        self.name = name
        self.type = type
    }
}

// 5. КОМПОЗИЦИЯ И УПРАВЛЕНИЕ (SYSTEM) [cite: 20]
class AccessControlSystem {
    // Храним историю логов (Композиция: система "состоит" из записей)
    private var accessLog: [String] = []
    
    func checkAccess(person: Person & AccessPolicy, facility: Facility) {
        if person.canAccess(facility: facility) {
            let message = "✅ \(person.name) (\(person.role)) получил доступ в \(facility.name)"
            accessLog.append(message)
            print(message)
        } else {
            let message = "❌ \(person.name) (\(person.role)) — ДОСТУП ЗАПРЕЩЕН в \(facility.name)"
            accessLog.append(message)
            print(message)
        }
    }
}

// --- ТЕСТИРОВАНИЕ ---

let system = AccessControlSystem()
let student = Student(id: "S101", name: "Алексей", major: "IT")
let teacher = Lecturer(id: "L505", name: "Иван Петрович", department: "Physics")

let lab = Facility(name: "Secret Lab 404", type: .laboratory)
let classRoom = Facility(name: "Room 201", type: .room)

print("--- Проверка системы доступа ---")
system.checkAccess(person: student, facility: classRoom) // Пройдет
system.checkAccess(person: student, facility: lab)       // Не пройдет
system.checkAccess(person: teacher, facility: lab)       // Пройдет