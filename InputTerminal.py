filename = "log.txt"
file = open(filename, 'a')

while True:
  row = input("Enter square row: ")
  col = input("Enter square col: ")
  file.write(f'{row},{col}\n')
  file.flush()