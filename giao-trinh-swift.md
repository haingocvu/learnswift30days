# Giáo trình Swift trong 4 tuần

24 thg 12, 2026 · @haivn

Sau 28 ngày, mỗi ngày khoảng 1,5–2 giờ, anh đọc hiểu được code Swift cơ bản và tự làm được một app iPhone nhỏ. Giáo trình giả định anh đã biết lập trình bằng ngôn ngữ khác.

## Lộ trình 4 tuần

Hai tuần đầu học ngôn ngữ, hai tuần sau làm app. Bắt đầu thứ Hai 28/12/2026 thì ngày ôn luôn rơi vào Chủ nhật và xong ngày 24/1/2027.

| Tuần | Trọng tâm | Sản phẩm cuối tuần |
| --- | --- | --- |
| 1 (ngày 1–7) | Cú pháp, collection, hàm, closure, optional | Chương trình dòng lệnh tính đơn hàng |
| 2 (ngày 8–14) | Struct, class, enum, protocol, lỗi, async/await | Chương trình tải và lọc dữ liệu JSON từ API |
| 3 (ngày 15–21) | SwiftUI: layout, state, danh sách, điều hướng | App danh sách việc cần làm, chưa lưu dữ liệu |
| 4 (ngày 22–28) | SwiftData, thông báo, hoàn thiện | App nhắc việc có lưu dữ liệu và báo đúng giờ |

## Chuẩn bị và nhịp học

Bản mới nhất là Xcode 27.3, đi kèm Swift 6.4 và cần macOS Tahoe 26.6 trở lên ([Apple](https://developer.apple.com/support/xcode)). Xcode miễn phí trên Mac App Store, và Simulator có sẵn đủ dùng cho cả tháng.

- [ ] Cập nhật macOS nếu máy đang dưới 26.6
- [ ] Cài Xcode, mở lần đầu và tải thêm iOS Simulator
- [ ] Tạo project **Command Line Tool** cho tuần 1–2
- [ ] Tạo một repo Git, commit mỗi ngày

Mỗi buổi chia ba phần:

1. **45–60 phút học:** làm các bài ghi trong cột “100 Days”, xem video hoặc đọc chữ, chọn một. Phần đã biết từ ngôn ngữ khác thì lướt cú pháp.
2. **45 phút gõ code:** tự gõ lại, không copy, rồi làm bài trong cột “Làm”.
3. **10 phút chốt:** viết ba dòng về điều vừa học và điều còn vướng, rồi commit.

Ngày bận thì chỉ học bài mới, để phần “Làm” sang ngày ôn. Tuần 1–2 nên tắt gợi ý code bằng AI. Khi kẹt quá 20 phút, hỏi AI để hiểu lỗi, rồi tự viết lại.

## Tuần 1: Cú pháp cốt lõi

Optional là phần quan trọng nhất tuần này, vì nó xuất hiện trong gần như mọi đoạn code Swift.

| Ngày | Học | 100 Days | Làm |
| --- | --- | --- | --- |
| 1 | `let`, `var`, kiểu dữ liệu, chuỗi `"\(x)"` | Day 1 + 2 | In hóa đơn có tên, giá, số lượng |
| 2 | Array, Dictionary, Set, enum đơn giản | Day 3 + 4 | Lưu danh sách sản phẩm và giá |
| 3 | `if`, `switch`, `for`, `while`, range | Day 5 + 6 | Xếp loại đơn theo giá trị |
| 4 | Hàm, nhãn tham số, giá trị mặc định, `throws` | Day 7 + 8 | Tách phép tính giảm giá thành hàm |
| 5 | Closure, `map`, `filter`, `sorted`, `reduce` | Day 9 | Lọc hàng dưới 250k, tính tổng tiền |
| 6 | Optional: `if let`, `guard let`, `??`, `?.` | Day 14 | Xử lý mã giảm giá không tồn tại |
| 7 | Ôn tập, đọc “A Swift Tour” | Checkpoint còn thiếu | Ghép lại thành chương trình tính đơn hàng |

```swift
let prices = ["áo": 199, "quần": 299, "mũ": 99]

let total = prices.values.reduce(0, +)
let cheap = prices.filter { $0.value < 250 }.keys.sorted()

// Tra Dictionary luôn trả về optional, vì key có thể không tồn tại
func price(of item: String) -> String {
    guard let value = prices[item] else { return "Không có \(item)" }
    return "\(item): \(value)k"
}

print(total, cheap, price(of: "giày"))
```

**Lỗi hay gặp:** dùng `!` để ép mở optional cho nhanh. Nếu giá trị là `nil`, app sẽ crash, nên mặc định dùng `guard let` hoặc `??`.

**Đạt khi:** anh giải thích được `String` khác `String?` thế nào, và viết được closure mà không cần tra.

## Tuần 2: Tổ chức code

Swift ưu tiên `struct` và `protocol` hơn kế thừa class. Nắm được điều này thì SwiftUI ở tuần 3 dễ hơn nhiều.

| Ngày | Học | 100 Days hoặc sách Swift | Làm |
| --- | --- | --- | --- |
| 8 | `struct`, computed property, `mutating`, `private` | Day 10 + 11 | Tạo `Product` và `Cart` |
| 9 | `class`, value type và reference type | Day 12 | Gán rồi sửa một bản sao, so sánh kết quả |
| 10 | `enum` có dữ liệu kèm, `switch` | Sách: chương Enumerations | Mô tả trạng thái đơn hàng |
| 11 | `protocol`, `extension` | Day 13 | Viết `Discount` với hai kiểu giảm giá |
| 12 | `do/catch`, `Codable` | Ôn Day 8. Day 36: bài Codable (chỉ có encode, phần decode xem code mẫu bên dưới). Sách: chương Error Handling | Đọc một chuỗi JSON thành struct |
| 13 | `async/await`, `Task`, `@MainActor` ở mức nhận biết | Sách: phần đầu chương Concurrency | Gọi API thật bằng `URLSession` |
| 14 | Ôn tập | Checkpoint còn thiếu | Tải danh sách, lọc theo từ khóa, in kết quả |

```swift
// main.swift
import Foundation

struct Post: Decodable, Identifiable {
    let id: Int
    let title: String
}

enum LoadError: Error {
    case badResponse
}

func loadPosts() async throws -> [Post] {
    let url = URL(string: "https://jsonplaceholder.typicode.com/posts")!
    let (data, response) = try await URLSession.shared.data(from: url)
    guard (response as? HTTPURLResponse)?.statusCode == 200 else {
        throw LoadError.badResponse
    }
    return try JSONDecoder().decode([Post].self, from: data)
}

do {
    let posts = try await loadPosts()
    for post in posts.prefix(5) {
        print(post.id, post.title)
    }
} catch {
    print("Không tải được:", error)
}
```

**Lỗi hay gặp:** sa đà vào actor và `Sendable`. Tháng này chỉ cần biết `await` là điểm chờ và giao diện phải cập nhật trên main actor.

**Đạt khi:** anh chọn được `struct` hay `class` cho một tình huống và nói được lý do.

## Tuần 3: SwiftUI

Trong SwiftUI, giao diện là kết quả của state: anh đổi dữ liệu, màn hình tự vẽ lại. Tuần này tạo project **iOS App** mới.

| Ngày | Học | 100 Days | Làm |
| --- | --- | --- | --- |
| 15 | `View`, `Form`, `@State`, `$` binding, Preview | Day 16 | Dựng một thẻ sản phẩm |
| 16 | `TextField`, `Picker`, tính toán từ state | Day 17 | Máy tính chia tiền |
| 17 | `VStack`, `HStack`, `ZStack`, `Button`, alert | Day 20 | Dựng lại một màn hình app anh hay dùng |
| 18 | `List`, `ForEach`, `Identifiable`, `onDelete` | Day 29: bài List. Day 36: bài onDelete() | Danh sách việc, thêm và xóa được |
| 19 | `sheet`, `@Observable`, `NavigationStack` | Day 36: bốn bài đầu. Day 43 | Màn hình chi tiết và form thêm việc |
| 20 | `@Binding`, `.task`, tải dữ liệu từ API | Day 53: bài @Binding. Day 49: bài URLSession | Hiển thị API của tuần 2, có báo lỗi khi mất mạng |
| 21 | Ôn tập | Không học bài mới. Còn vướng `Identifiable` thì đọc Day 37: hai bài đầu | Hoàn thiện app danh sách việc |

```swift
import SwiftUI

struct TodoItem: Identifiable {
    let id = UUID()
    var title: String
}

struct ContentView: View {
    @State private var items = [TodoItem(title: "Học Swift")]
    @State private var draft = ""

    var body: some View {
        NavigationStack {
            List {
                TextField("Việc mới", text: $draft)
                    .onSubmit(addItem)
                ForEach(items) { item in
                    Text(item.title)
                }
                .onDelete { items.remove(atOffsets: $0) }
            }
            .navigationTitle("Việc cần làm")
        }
    }

    private func addItem() {
        guard !draft.isEmpty else { return }
        items.append(TodoItem(title: draft))
        draft = ""
    }
}
```

**Lỗi hay gặp:** học theo bài cũ dùng `NavigationView` hoặc `ObservableObject`. Với app mới, dùng `NavigationStack` và `@Observable`.

**Đạt khi:** anh phân biệt được `@State` (view tự giữ dữ liệu) và `@Binding` (view mượn dữ liệu của view khác).

## Tuần 4: Làm app nhắc việc

App nhắc việc dùng lại gần hết kiến thức ba tuần trước, chạy hoàn toàn trên máy và không tốn phí API.

| Ngày | Học | 100 Days | Làm |
| --- | --- | --- | --- |
| 22 | Chốt phạm vi | Không học bài mới | Vẽ hai màn hình: danh sách và thêm nhắc việc |
| 23 | SwiftData: `@Model`, `modelContainer`, `@Query` | Day 53: bài SwiftData. Day 54 | Lưu nhắc việc, tắt mở app vẫn còn |
| 24 | `DatePicker`, sửa, xóa, đánh dấu xong | Day 26: bài DatePicker. Day 55: bài xóa. Day 57: bài sửa | Hoàn thành luồng thêm, sửa, xóa |
| 25 | `UserNotifications`: xin quyền, đặt lịch, hủy | Day 81: bài local notifications | Nhận thông báo đúng giờ |
| 26 | Breakpoint, đọc lỗi, Swift Testing | Không có | Thêm target Unit Testing Bundle, tách hàm lọc việc quá hạn, viết ba test |
| 27 | Màn hình trống, dark mode, icon | Không có | Dọn code và giao diện |
| 28 | Tổng kết | Không có | Cài lên iPhone thật, ghi lại ba điểm cần sửa |

**Ngày 23–24: lưu, hiển thị và xóa**

```swift
import SwiftUI
import SwiftData

@Model
final class Reminder {
    var notificationID = UUID().uuidString
    var title: String
    var dueDate: Date
    var isDone = false

    init(title: String, dueDate: Date) {
        self.title = title
        self.dueDate = dueDate
    }
}

@main
struct ReminderApp: App {
    var body: some Scene {
        WindowGroup {
            ReminderListView()
        }
        .modelContainer(for: Reminder.self)
    }
}

struct ReminderListView: View {
    @Environment(\.modelContext) private var context
    @Query(sort: \Reminder.dueDate) private var reminders: [Reminder]

    var body: some View {
        NavigationStack {
            List {
                ForEach(reminders) { reminder in
                    Text(reminder.title)
                }
                .onDelete(perform: delete)
            }
            .navigationTitle("Nhắc việc")
        }
    }

    private func delete(at offsets: IndexSet) {
        for reminder in offsets.map({ reminders[$0] }) {
            cancelNotification(id: reminder.notificationID)
            context.delete(reminder)
        }
    }
}
```

**Ngày 25: đặt và hủy thông báo**

```swift
import Foundation
import UserNotifications

enum ReminderError: Error {
    case dateInPast
    case permissionDenied
}

func scheduleNotification(id: String, title: String, at date: Date) async throws {
    // Lịch chỉ tính đến phút, nên giờ còn trong phút hiện tại cũng coi như đã qua
    let parts = Calendar.current.dateComponents(
        [.year, .month, .day, .hour, .minute], from: date)
    let trigger = UNCalendarNotificationTrigger(dateMatching: parts, repeats: false)
    guard trigger.nextTriggerDate() != nil else { throw ReminderError.dateInPast }

    let center = UNUserNotificationCenter.current()
    guard try await center.requestAuthorization(options: [.alert, .sound]) else {
        throw ReminderError.permissionDenied
    }

    let content = UNMutableNotificationContent()
    content.title = title
    content.sound = .default

    try await center.add(
        UNNotificationRequest(identifier: id, content: content, trigger: trigger))
}

func cancelNotification(id: String) {
    UNUserNotificationCenter.current()
        .removePendingNotificationRequests(withIdentifiers: [id])
}
```

**Lỗi hay gặp:**

- Tưởng thông báo hỏng vì app đang mở. Mặc định iOS không hiện thông báo khi app ở trước mặt, nên hãy về màn hình chính rồi chờ.
- Đánh dấu xong nhưng quên hủy thông báo. Khi sửa giờ, gọi lại `scheduleNotification` với cùng `notificationID` để thay lịch cũ.
- Người dùng từ chối quyền mà app im lặng. Bắt lỗi `permissionDenied` và hiện hướng dẫn mở Settings.

**Cài lên iPhone thật:** bật Developer Mode trong Settings > Privacy & Security của iPhone, rồi chọn Team trong Signing & Capabilities của Xcode. Tài khoản Apple miễn phí là đủ, nhưng app hết hạn sau 7 ngày và phải cài lại từ Xcode.

**Nếu còn thời gian:** thay `.default` bằng `UNNotificationSound(named:)` để phát một đoạn ghi âm ngắn. File phải dưới 30 giây, ở định dạng `.wav`, `.aiff` hoặc `.caf`, và được thêm vào project. Bản ghi `.m4a` từ Voice Memos phải đổi định dạng trước.

**Đạt khi:** anh tạo nhắc việc, tắt hẳn app và vẫn nhận được thông báo.

## Tự kiểm tra cuối tháng

Làm được cả bảy việc dưới đây mà không cần AI viết hộ là đã nắm cơ bản.

- [ ] Mở optional an toàn bằng ba cách khác nhau
- [ ] Giải thích vì sao SwiftUI dùng `struct` cho view
- [ ] Viết một protocol và hai kiểu tuân theo nó
- [ ] Gọi một API, đọc JSON và xử lý khi mất mạng
- [ ] Dựng một danh sách có thêm, xóa và màn hình chi tiết
- [ ] Lưu dữ liệu bằng SwiftData và giải thích `@Query` làm gì
- [ ] Đọc một lỗi biên dịch và tìm ra dòng cần sửa

Nếu bị trễ, bỏ ngày 27 trước, rồi đến phần viết test của ngày 26 (vẫn học breakpoint và đọc lỗi). Trễ hơn ba ngày thì lùi ngày kết thúc, đừng bỏ thêm bài. Ngày 5, 6, 8, 9, 11, 13, 15, 18, 19 và 23 là nền của các phần sau nên không được bỏ.

**Để sang tháng sau:** generic, UIKit, Combine, concurrency nâng cao, macro, CloudKit và phát hành lên App Store.

## Tài liệu miễn phí

Chọn 100 Days of SwiftUI làm nguồn chính, hai nguồn còn lại để tra cứu và xem thêm.

| Tài liệu | Dùng khi nào |
| --- | --- |
| [100 Days of SwiftUI](https://www.hackingwithswift.com/100/swiftui) | Học hằng ngày, theo cột “100 Days” ở từng tuần |
| [The Swift Programming Language](https://docs.swift.org/swift-book/) | Sách chính thức: “A Swift Tour” ở ngày 7, các chương ghi trong tuần 2, và tra cứu |
| [Develop in Swift Tutorials](https://developer.apple.com/tutorials/develop-in-swift/) | Bài thực hành của Apple, làm thêm ở tuần 3–4 nếu dư thời gian |

100 Days of SwiftUI là khóa của Paul Hudson, không phải của Apple, và có thể quay trên bản Xcode cũ hơn. Khi khóa học khác với sách Swift hoặc tài liệu Apple, theo hai nguồn chính thức.
