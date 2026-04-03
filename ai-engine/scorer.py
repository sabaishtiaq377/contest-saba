def calculate_score(found_flags, red_flags):
    total_score = 0

    for flag_message in found_flags:
        for flag in red_flags:
            if flag['message'] == flag_message:
                total_score += flag['weight']

    # Cap score at 100
    total_score = min(total_score, 100)

    return total_score


def get_verdict(score):
    if score <= 15:
        return 'Safe'
    elif score <= 45:
        return 'Suspicious'
    else:
        return 'Fake'