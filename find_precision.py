# Let's search for what prev and current could be
# prev formats as 5' 3 3/4" with precision P
# curr formats as 6' 2 1/4" with precision P
# but prev + curr = 137.875 or 137.88!

# Wait, what if precision was 1/2" or something else?
# Wait! In the user's previous screenshot:
# Notice the badge: "ROUNDED TO 1/2""!
# In request 1, the user uploaded a screenshot where the badge said: "ROUNDED TO 1/2""!
# In request 2, the user uploaded a screenshot where the badge said: "ROUNDED TO 1/2""!
# In request 10, the badge said: "ROUNDED TO 1/2""!
# What if AppState.precision was 2 (1/2")?!
