const ALGORITHM_EXAMPLES = {
  "冒泡排序": {
    language: "python",
    icon: "🔄",
    code: `def bubble_sort(arr):
    n = len(arr)
    for i in range(n):
        for j in range(0, n-i-1):
            if arr[j] > arr[j+1]:
                arr[j], arr[j+1] = arr[j+1], arr[j]
    return arr

result = bubble_sort([64, 34, 25, 12, 22, 11, 90])`
  },
  "选择排序": {
    language: "python",
    icon: "👆",
    code: `def selection_sort(arr):
    n = len(arr)
    for i in range(n):
        min_idx = i
        for j in range(i+1, n):
            if arr[j] < arr[min_idx]:
                min_idx = j
        arr[i], arr[min_idx] = arr[min_idx], arr[i]
    return arr

result = selection_sort([64, 25, 12, 22, 11])`
  },
  "插入排序": {
    language: "python",
    icon: "📥",
    code: `def insertion_sort(arr):
    for i in range(1, len(arr)):
        key = arr[i]
        j = i - 1
        while j >= 0 and arr[j] > key:
            arr[j + 1] = arr[j]
            j -= 1
        arr[j + 1] = key
    return arr

result = insertion_sort([12, 11, 13, 5, 6])`
  },
  "归并排序": {
    language: "python",
    icon: "🔀",
    code: `def merge_sort(arr):
    if len(arr) <= 1:
        return arr
    mid = len(arr) // 2
    left = merge_sort(arr[:mid])
    right = merge_sort(arr[mid:])
    return merge(left, right)

def merge(left, right):
    result = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            result.append(left[i])
            i += 1
        else:
            result.append(right[j])
            j += 1
    result.extend(left[i:])
    result.extend(right[j:])
    return result

result = merge_sort([38, 27, 43, 3, 9, 82, 10])`
  },
  "快速排序": {
    language: "python",
    icon: "⚡",
    code: `def quick_sort(arr):
    if len(arr) <= 1:
        return arr
    pivot = arr[len(arr) // 2]
    left = [x for x in arr if x < pivot]
    middle = [x for x in arr if x == pivot]
    right = [x for x in arr if x > pivot]
    return quick_sort(left) + middle + quick_sort(right)

result = quick_sort([10, 7, 8, 9, 1, 5])`
  },
  "二分查找": {
    language: "python",
    icon: "🔍",
    code: `def binary_search(arr, target):
    left, right = 0, len(arr) - 1
    while left <= right:
        mid = (left + right) // 2
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    return -1

arr = [2, 3, 4, 10, 40]
target = 10
result = binary_search(arr, target)`
  },
  "栈操作": {
    language: "python",
    icon: "📚",
    code: `stack = []
stack.append(10)
stack.append(20)
stack.append(30)
print("栈:", stack)
top = stack.pop()
print("弹出:", top)
stack.append(40)
top = stack.pop()
print("弹出:", top)
print("最终栈:", stack)`
  },
  "队列操作": {
    language: "python",
    icon: "🚶",
    code: `from collections import deque
queue = deque()
queue.append(10)
queue.append(20)
queue.append(30)
print("队列:", list(queue))
front = queue.popleft()
print("出队:", front)
queue.append(40)
front = queue.popleft()
print("出队:", front)
print("最终队列:", list(queue))`
  },
  "链表反转": {
    language: "python",
    icon: "🔗",
    code: `class ListNode:
    def __init__(self, val=0):
        self.val = val
        self.next = None

def reverse_list(head):
    prev = None
    curr = head
    while curr:
        next_temp = curr.next
        curr.next = prev
        prev = curr
        curr = next_temp
    return prev

# 创建链表: 1->2->3->4->5
head = ListNode(1)
head.next = ListNode(2)
head.next.next = ListNode(3)
head.next.next.next = ListNode(4)
head.next.next.next.next = ListNode(5)

result = reverse_list(head)`
  },
  "BST插入与查找": {
    language: "python",
    icon: "🌳",
    code: `class TreeNode:
    def __init__(self, val):
        self.val = val
        self.left = None
        self.right = None

def insert(root, val):
    if not root:
        return TreeNode(val)
    if val < root.val:
        root.left = insert(root.left, val)
    else:
        root.right = insert(root.right, val)
    return root

def search(root, target):
    if not root or root.val == target:
        return root
    if target < root.val:
        return search(root.left, target)
    return search(root.right, target)

root = None
for val in [50, 30, 70, 20, 40, 60, 80]:
    root = insert(root, val)

result = search(root, 40)`
  },
  "最大堆操作": {
    language: "python",
    icon: "⛰️",
    code: `import heapq

arr = [1, 3, 5, 7, 9, 2, 4, 6, 8, 0]
# Python的heapq是最小堆，取反实现最大堆
max_heap = [-x for x in arr]
heapq.heapify(max_heap)
print("最大堆:", [-x for x in max_heap])

largest = -heapq.heappop(max_heap)
print("取出最大值:", largest)
print("堆剩余:", [-x for x in max_heap])

heapq.heappush(max_heap, -10)
print("插入10后:", [-x for x in max_heap])

largest = -heapq.heappop(max_heap)
print("取出最大值:", largest)`
  },
  "哈希表操作": {
    language: "python",
    icon: "#️⃣",
    code: `hash_table = {}
keys = ["apple", "banana", "cherry", "date", "elderberry"]
values = [5, 3, 8, 1, 6]

for i in range(len(keys)):
    hash_table[keys[i]] = values[i]
    print(f"插入 {keys[i]}: {values[i]}")

print("哈希表:", hash_table)
print("查找 banana:", hash_table.get("banana"))
print("查找 grape:", hash_table.get("grape", "未找到"))
del hash_table["cherry"]
print("删除cherry后:", hash_table)`
  },
  "Dijkstra最短路径": {
    language: "python",
    icon: "🗺️",
    code: `import heapq

def dijkstra(graph, start):
    distances = {node: float('inf') for node in graph}
    distances[start] = 0
    pq = [(0, start)]
    visited = set()

    while pq:
        dist, node = heapq.heappop(pq)
        if node in visited:
            continue
        visited.add(node)

        for neighbor, weight in graph[node]:
            new_dist = dist + weight
            if new_dist < distances[neighbor]:
                distances[neighbor] = new_dist
                heapq.heappush(pq, (new_dist, neighbor))

    return distances

graph = {
    'A': [('B', 4), ('C', 1)],
    'C': [('B', 2), ('D', 5)],
    'B': [('D', 1)],
    'D': []
}
result = dijkstra(graph, 'A')`
  }
};
